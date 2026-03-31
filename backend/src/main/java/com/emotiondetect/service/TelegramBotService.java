package com.emotiondetect.service;

import com.emotiondetect.model.Message;
import com.emotiondetect.model.TelegramGroup;
import com.emotiondetect.model.TelegramMember;
import com.emotiondetect.repository.MessageRepository;
import com.emotiondetect.repository.TelegramGroupRepository;
import com.emotiondetect.repository.TelegramMemberRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.telegram.telegrambots.bots.TelegramLongPollingBot;
import org.telegram.telegrambots.meta.api.methods.send.SendMessage;
import org.telegram.telegrambots.meta.api.objects.Update;
import org.telegram.telegrambots.meta.api.objects.User;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import jakarta.annotation.PostConstruct;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Component
@Slf4j
public class TelegramBotService extends TelegramLongPollingBot {

    @Value("${telegram.bot.token:}")
    private String botToken;

    @Value("${telegram.bot.username:senseemobot}")
    private String botUsername;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private TelegramGroupRepository groupRepository;

    @Autowired
    private TelegramMemberRepository memberRepository;

    @Autowired
    private EmotionAnalysisService emotionAnalysisService;

    @Autowired(required = false)
    private SimpMessagingTemplate messagingTemplate;

    @Override
    public String getBotUsername() {
        return botUsername;
    }

    @Override
    public String getBotToken() {
        return botToken;
    }

    @Override
    public void onUpdateReceived(Update update) {
        if (!update.hasMessage() || !update.getMessage().hasText()) return;

        org.telegram.telegrambots.meta.api.objects.Message telegramMsg = update.getMessage();
        String text = telegramMsg.getText();
        org.telegram.telegrambots.meta.api.objects.Chat chat = telegramMsg.getChat();
        User from = telegramMsg.getFrom();

        log.info("Message from {}: {}", from.getUserName(), text);

        if (text.startsWith("/")) {
            handleCommand(text, chat.getId().toString(), from);
            return;
        }

        TelegramGroup group = getOrCreateGroup(chat.getId(),
            chat.getTitle() != null ? chat.getTitle() : chat.getFirstName());
        registerMember(from, group);

        EmotionAnalysisService.EmotionResult result = emotionAnalysisService.analyzeEmotion(text);

        Message message = Message.builder()
            .text(text)
            .telegramMessageId((long) telegramMsg.getMessageId())
            .telegramUserId(from.getId())
            .telegramUsername(from.getUserName() != null ? from.getUserName() : from.getFirstName())
            .telegramFirstName(from.getFirstName())
            .chatId(chat.getId())
            .chatName(chat.getTitle() != null ? chat.getTitle() : chat.getFirstName())
            .emotion(result.emotion())
            .confidenceScore(result.confidence())
            .sentimentScore(result.sentimentScore())
            .sentiment(result.sentiment())
            .source("TELEGRAM")
            .group(group)
            .build();

        messageRepository.save(message);
        group.setLastActivity(LocalDateTime.now());
        groupRepository.save(group);
        broadcastMessage(message);

        log.info("Saved — Emotion: {} ({})%", result.emotion(), Math.round(result.confidence() * 100));
    }

    private void handleCommand(String text, String chatId, User from) {
        String command = text.split(" ")[0].toLowerCase();
        try {
            switch (command) {
                case "/start" -> sendReply(chatId,
                    "🤖 *Emotion Detection Bot Active!*\n\nAll messages will now be analyzed.\nEmotions: 😊 😢 😠 😨 😲 🤢 😐");
                case "/stats" -> {
                    long count = messageRepository.countByChatId(Long.parseLong(chatId));
                    sendReply(chatId, "📈 Messages analyzed: " + count);
                }
                case "/help" -> sendReply(chatId, "Commands:\n/start\n/stats\n/help");
            }
        } catch (Exception e) {
            log.error("Command error: {}", e.getMessage());
        }
    }

    private TelegramGroup getOrCreateGroup(Long chatId, String name) {
        return groupRepository.findByChatId(chatId).orElseGet(() -> {
            TelegramGroup g = TelegramGroup.builder()
                .chatId(chatId).name(name).isActive(true).memberCount(0).build();
            return groupRepository.save(g);
        });
    }

    private void registerMember(User from, TelegramGroup group) {
        Optional<TelegramMember> existing = memberRepository.findByTelegramUserId(from.getId());
        if (existing.isPresent()) {
            TelegramMember m = existing.get();
            m.setLastSeen(LocalDateTime.now());
            m.setMessageCount(m.getMessageCount() + 1);
            memberRepository.save(m);
        } else {
            TelegramMember m = TelegramMember.builder()
                .telegramUserId(from.getId())
                .username(from.getUserName() != null ? from.getUserName() : from.getFirstName())
                .firstName(from.getFirstName())
                .lastName(from.getLastName())
                .group(group).messageCount(1).build();
            memberRepository.save(m);
            group.setMemberCount(group.getMemberCount() + 1);
            groupRepository.save(group);
        }
    }

    private void sendReply(String chatId, String text) throws TelegramApiException {
        execute(SendMessage.builder().chatId(chatId).text(text).parseMode("Markdown").build());
    }

    private void broadcastMessage(Message message) {
        if (messagingTemplate == null) return;
        try {
            Map<String, Object> payload = new HashMap<>();
            payload.put("id", message.getId());
            payload.put("text", message.getText());
            payload.put("username", message.getTelegramUsername());
            payload.put("firstName", message.getTelegramFirstName());
            payload.put("emotion", message.getEmotion().name());
            payload.put("confidence", message.getConfidenceScore());
            payload.put("sentiment", message.getSentiment().name());
            payload.put("sentimentScore", message.getSentimentScore());
            payload.put("chatName", message.getChatName());
            payload.put("createdAt", message.getCreatedAt().toString());
            messagingTemplate.convertAndSend("/topic/messages", payload);
        } catch (Exception e) {
            log.warn("Broadcast failed: {}", e.getMessage());
        }
    }

    public Message analyzeManualMessage(String text, String username) {
        EmotionAnalysisService.EmotionResult result = emotionAnalysisService.analyzeEmotion(text);
        Message message = Message.builder()
            .text(text)
            .telegramUsername(username != null ? username : "manual_user")
            .chatName("Manual Analysis")
            .emotion(result.emotion())
            .confidenceScore(result.confidence())
            .sentimentScore(result.sentimentScore())
            .sentiment(result.sentiment())
            .source("MANUAL")
            .build();
        return messageRepository.save(message);
    }
    @PostConstruct
    public void init() {
        System.out.println("=== TelegramBotService LOADED ===");
        System.out.println("=== Bot username: " + botUsername);
        System.out.println("=== Bot token empty: " + (botToken == null || botToken.isEmpty() || botToken.equals("YOUR_NEW_TOKEN_HERE")));
    }
}