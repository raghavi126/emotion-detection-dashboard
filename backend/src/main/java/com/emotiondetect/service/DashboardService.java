package com.emotiondetect.service;

import com.emotiondetect.model.Message;
import com.emotiondetect.model.TelegramGroup;
import com.emotiondetect.repository.MessageRepository;
import com.emotiondetect.repository.TelegramGroupRepository;
import com.emotiondetect.repository.TelegramMemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final MessageRepository messageRepository;
    private final TelegramGroupRepository groupRepository;
    private final TelegramMemberRepository memberRepository;

    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();

        summary.put("totalMessages", safeCount(() -> messageRepository.count()));
        summary.put("todayMessages", safeCount(() ->
            messageRepository.countByCreatedAtAfter(
                LocalDateTime.now().truncatedTo(ChronoUnit.DAYS))));
        summary.put("totalGroups", safeCount(() -> groupRepository.countByIsActiveTrue()));
        summary.put("totalMembers", safeCount(() -> memberRepository.count()));

        Map<String, Long> emotionBreakdown = new LinkedHashMap<>();
        try {
            for (Object[] row : messageRepository.countByEmotion()) {
                if (row[0] != null)
                    emotionBreakdown.put(((Message.EmotionLabel) row[0]).name(), (Long) row[1]);
            }
        } catch (Exception e) { log.warn("emotionBreakdown error: {}", e.getMessage()); }
        summary.put("emotionBreakdown", emotionBreakdown);

        Map<String, Long> sentimentBreakdown = new LinkedHashMap<>();
        try {
            for (Object[] row : messageRepository.countBySentiment()) {
                if (row[0] != null)
                    sentimentBreakdown.put(((Message.SentimentLabel) row[0]).name(), (Long) row[1]);
            }
        } catch (Exception e) { log.warn("sentimentBreakdown error: {}", e.getMessage()); }
        summary.put("sentimentBreakdown", sentimentBreakdown);

        List<Map<String, Object>> recent = new ArrayList<>();
        try {
            recent = messageRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(0, 10))
                .getContent().stream().map(this::messageToMap).collect(Collectors.toList());
        } catch (Exception e) { log.warn("recentMessages error: {}", e.getMessage()); }
        summary.put("recentMessages", recent);

        return summary;
    }

    public Map<String, Object> getEmotionTrend(int days) {
        Map<String, Object> result = new LinkedHashMap<>();
        Map<String, Map<String, Long>> trendData = new LinkedHashMap<>();
        try {
            LocalDateTime since = LocalDateTime.now().minusDays(days);
            for (Object[] row : messageRepository.getEmotionTrend(since)) {
                if (row[0] == null || row[1] == null) continue;
                String date = row[0].toString();
                String emotion = ((Message.EmotionLabel) row[1]).name();
                Long count = (Long) row[2];
                trendData.computeIfAbsent(date, k -> new LinkedHashMap<>()).put(emotion, count);
            }
        } catch (Exception e) { log.warn("getEmotionTrend error: {}", e.getMessage()); }
        result.put("trend", trendData);
        result.put("period", days);
        return result;
    }

    public List<Map<String, Object>> getGroupStats() {
        List<Map<String, Object>> list = new ArrayList<>();
        try {
            for (TelegramGroup group : groupRepository.findByIsActiveTrue()) {
                Map<String, Object> stats = new LinkedHashMap<>();
                stats.put("id", group.getId());
                stats.put("chatId", group.getChatId());
                stats.put("name", group.getName());
                stats.put("memberCount", group.getMemberCount() != null ? group.getMemberCount() : 0);
                stats.put("lastActivity", group.getLastActivity());
                stats.put("isActive", group.getIsActive());

                long msgCount = 0;
                try { msgCount = messageRepository.countByChatId(group.getChatId()); } catch (Exception ignored) {}
                stats.put("messageCount", msgCount);

                Map<String, Long> emotionMap = new LinkedHashMap<>();
                try {
                    for (Object[] row : messageRepository.countByEmotionForGroup(group.getChatId())) {
                        if (row[0] != null)
                            emotionMap.put(((Message.EmotionLabel) row[0]).name(), (Long) row[1]);
                    }
                } catch (Exception ignored) {}
                stats.put("emotions", emotionMap);

                double avgSentiment = 0.0;
                try {
                    Double avg = messageRepository.getAvgSentimentForGroup(group.getChatId());
                    avgSentiment = avg != null ? avg : 0.0;
                } catch (Exception ignored) {}
                stats.put("avgSentiment", avgSentiment);

                list.add(stats);
            }
        } catch (Exception e) { log.warn("getGroupStats error: {}", e.getMessage()); }
        return list;
    }

    public List<Map<String, Object>> getMessages(int page, int size) {
        try {
            return messageRepository.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size))
                .getContent().stream().map(this::messageToMap).collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("getMessages error: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<Map<String, Object>> searchMessages(String query) {
        try {
            return messageRepository.searchByText(query).stream()
                .map(this::messageToMap).collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("searchMessages error: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private long safeCount(CountSupplier supplier) {
        try { return supplier.get(); } catch (Exception e) { return 0L; }
    }

    @FunctionalInterface
    interface CountSupplier { long get() throws Exception; }

    private Map<String, Object> messageToMap(Message m) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("text", m.getText());
        map.put("username", m.getTelegramUsername());
        map.put("firstName", m.getTelegramFirstName());
        map.put("chatName", m.getChatName());
        map.put("emotion", m.getEmotion() != null ? m.getEmotion().name() : "NEUTRAL");
        map.put("confidence", m.getConfidenceScore() != null ? m.getConfidenceScore() : 0.5);
        map.put("sentiment", m.getSentiment() != null ? m.getSentiment().name() : "NEUTRAL");
        map.put("sentimentScore", m.getSentimentScore() != null ? m.getSentimentScore() : 0.0);
        map.put("source", m.getSource());
        map.put("createdAt", m.getCreatedAt() != null ? m.getCreatedAt().toString() : null);
        return map;
    }
}