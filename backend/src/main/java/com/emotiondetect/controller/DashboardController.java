package com.emotiondetect.controller;

import com.emotiondetect.model.Message;
import com.emotiondetect.service.DashboardService;
import com.emotiondetect.service.TelegramBotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class DashboardController {

    private final DashboardService dashboardService;
    private final TelegramBotService telegramBotService;

    /**
     * GET /api/dashboard - Main dashboard summary
     */
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(dashboardService.getDashboardSummary());
    }

    /**
     * GET /api/emotions/trend?days=7 - Emotion trend over time
     */
    @GetMapping("/emotions/trend")
    public ResponseEntity<Map<String, Object>> getEmotionTrend(@RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(dashboardService.getEmotionTrend(days));
    }

    /**
     * GET /api/groups - All Telegram groups
     */
    @GetMapping("/groups")
    public ResponseEntity<List<Map<String, Object>>> getGroups() {
        return ResponseEntity.ok(dashboardService.getGroupStats());
    }

    /**
     * GET /api/messages - Paginated messages
     */
    @GetMapping("/messages")
    public ResponseEntity<List<Map<String, Object>>> getMessages(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(dashboardService.getMessages(page, size));
    }

    /**
     * GET /api/messages/search?q=keyword
     */
    @GetMapping("/messages/search")
    public ResponseEntity<List<Map<String, Object>>> searchMessages(@RequestParam String q) {
        return ResponseEntity.ok(dashboardService.searchMessages(q));
    }

    /**
     * POST /api/analyze - Manual text analysis
     */
    @PostMapping("/analyze")
    public ResponseEntity<Map<String, Object>> analyzeText(@RequestBody Map<String, String> body) {
        String text = body.get("text");
        String username = body.getOrDefault("username", "manual_user");

        if (text == null || text.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Text is required"));
        }

        Message result = telegramBotService.analyzeManualMessage(text, username);

        return ResponseEntity.ok(Map.of(
            "id", result.getId(),
            "text", result.getText(),
            "emotion", result.getEmotion().name(),
            "confidence", result.getConfidenceScore(),
            "sentiment", result.getSentiment().name(),
            "sentimentScore", result.getSentimentScore()
        ));
    }

    /**
     * GET /api/health - Health check
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "UP");
        response.put("service", "Emotion Detection API");
        response.put("telegram", telegramBotService != null ? "enabled" : "disabled");
        return ResponseEntity.ok(response);
    }
}
