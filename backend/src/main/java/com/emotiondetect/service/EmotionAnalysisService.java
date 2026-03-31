package com.emotiondetect.service;

import com.emotiondetect.model.Message;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.*;
import java.util.regex.Pattern;

@Service
@Slf4j
public class EmotionAnalysisService {

    @Value("${ml.service.url:http://localhost:8001}")
    private String mlServiceUrl;

    private final WebClient webClient;

    // Keyword-based fallback emotion detection
    private static final Map<Message.EmotionLabel, List<String>> EMOTION_KEYWORDS = new HashMap<>();

    static {
        EMOTION_KEYWORDS.put(Message.EmotionLabel.HAPPINESS, Arrays.asList(
            "happy", "joy", "excited", "amazing", "wonderful", "great", "love",
            "fantastic", "excellent", "brilliant", "awesome", "delighted", "glad",
            "cheerful", "thrilled", "ecstatic", "😊", "😄", "😁", "❤️", "🎉"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.SADNESS, Arrays.asList(
            "sad", "unhappy", "depressed", "crying", "tears", "grief", "sorrow",
            "heartbroken", "miserable", "lonely", "devastated", "disappointed",
            "hopeless", "gloomy", "mourning", "😢", "😭", "💔", "😞"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.ANGER, Arrays.asList(
            "angry", "furious", "rage", "mad", "hate", "outraged", "infuriated",
            "irritated", "annoyed", "frustrated", "disgusted", "hostile", "livid",
            "enraged", "😠", "😡", "🤬", "👊", "🔥"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.FEAR, Arrays.asList(
            "scared", "afraid", "terrified", "fearful", "anxious", "worried",
            "nervous", "panic", "dread", "horror", "frightened", "terror",
            "phobia", "nightmare", "😨", "😱", "😰", "😟"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.SURPRISE, Arrays.asList(
            "surprised", "shocked", "astonished", "amazed", "unexpected",
            "unbelievable", "wow", "omg", "whoa", "incredible", "stunning",
            "speechless", "😲", "😯", "🤯", "!"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.DISGUST, Arrays.asList(
            "disgusting", "gross", "revolting", "horrible", "awful", "terrible",
            "nasty", "vile", "repulsive", "appalling", "yuck", "ugh",
            "🤢", "🤮", "😖", "😣"
        ));
    }

    private static final Map<String, Double> POSITIVE_WORDS = new HashMap<>();
    private static final Map<String, Double> NEGATIVE_WORDS = new HashMap<>();

    static {
        POSITIVE_WORDS.put("good", 0.7); POSITIVE_WORDS.put("great", 0.9);
        POSITIVE_WORDS.put("excellent", 0.95); POSITIVE_WORDS.put("wonderful", 0.9);
        POSITIVE_WORDS.put("happy", 0.85); POSITIVE_WORDS.put("love", 0.9);
        POSITIVE_WORDS.put("amazing", 0.9); POSITIVE_WORDS.put("fantastic", 0.92);
        POSITIVE_WORDS.put("awesome", 0.88); POSITIVE_WORDS.put("perfect", 0.95);
        POSITIVE_WORDS.put("best", 0.85); POSITIVE_WORDS.put("nice", 0.7);
        POSITIVE_WORDS.put("beautiful", 0.85); POSITIVE_WORDS.put("brilliant", 0.9);

        NEGATIVE_WORDS.put("bad", -0.7); NEGATIVE_WORDS.put("terrible", -0.9);
        NEGATIVE_WORDS.put("awful", -0.85); NEGATIVE_WORDS.put("horrible", -0.9);
        NEGATIVE_WORDS.put("hate", -0.9); NEGATIVE_WORDS.put("worst", -0.95);
        NEGATIVE_WORDS.put("disgusting", -0.85); NEGATIVE_WORDS.put("angry", -0.8);
        NEGATIVE_WORDS.put("sad", -0.75); NEGATIVE_WORDS.put("fear", -0.75);
        NEGATIVE_WORDS.put("scared", -0.8); NEGATIVE_WORDS.put("pain", -0.7);
    }

    public EmotionAnalysisService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    /**
     * Analyze emotion from text. First tries ML service, falls back to keyword-based.
     */
    public EmotionResult analyzeEmotion(String text) {
        try {
            return callMlService(text);
        } catch (Exception e) {
            log.debug("ML service unavailable, using fallback: {}", e.getMessage());
            return fallbackAnalysis(text);
        }
    }

    private EmotionResult callMlService(String text) {
        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("text", text);

            Map response = webClient.post()
                .uri(mlServiceUrl + "/analyze")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(java.time.Duration.ofSeconds(5))
                .block();

            if (response != null) {
                String emotionStr = (String) response.get("emotion");
                Double confidence = ((Number) response.get("confidence")).doubleValue();
                Double sentimentScore = ((Number) response.get("sentiment_score")).doubleValue();

                Message.EmotionLabel emotion = Message.EmotionLabel.valueOf(emotionStr.toUpperCase());
                Message.SentimentLabel sentiment = sentimentScore > 0.1
                    ? Message.SentimentLabel.POSITIVE
                    : sentimentScore < -0.1
                        ? Message.SentimentLabel.NEGATIVE
                        : Message.SentimentLabel.NEUTRAL;

                return new EmotionResult(emotion, confidence, sentimentScore, sentiment);
            }
        } catch (Exception e) {
            throw new RuntimeException("ML service error: " + e.getMessage());
        }
        throw new RuntimeException("Empty ML response");
    }

    private EmotionResult fallbackAnalysis(String text) {
        String lowerText = text.toLowerCase();

        // Count keyword matches per emotion
        Map<Message.EmotionLabel, Integer> emotionScores = new EnumMap<>(Message.EmotionLabel.class);
        for (Message.EmotionLabel emotion : Message.EmotionLabel.values()) {
            emotionScores.put(emotion, 0);
        }

        for (Map.Entry<Message.EmotionLabel, List<String>> entry : EMOTION_KEYWORDS.entrySet()) {
            int score = 0;
            for (String keyword : entry.getValue()) {
                if (lowerText.contains(keyword.toLowerCase())) {
                    score++;
                }
            }
            emotionScores.put(entry.getKey(), score);
        }

        // Find dominant emotion
        Message.EmotionLabel dominantEmotion = Message.EmotionLabel.NEUTRAL;
        int maxScore = 0;
        for (Map.Entry<Message.EmotionLabel, Integer> entry : emotionScores.entrySet()) {
            if (entry.getValue() > maxScore) {
                maxScore = entry.getValue();
                dominantEmotion = entry.getKey();
            }
        }

        // Calculate confidence
        double totalScore = emotionScores.values().stream().mapToInt(Integer::intValue).sum();
        double confidence = totalScore > 0 ? (double) maxScore / totalScore : 0.5;
        confidence = Math.max(0.45, Math.min(0.95, confidence));

        // Calculate sentiment score
        double sentimentScore = calculateSentimentScore(lowerText);
        Message.SentimentLabel sentiment = sentimentScore > 0.1
            ? Message.SentimentLabel.POSITIVE
            : sentimentScore < -0.1
                ? Message.SentimentLabel.NEGATIVE
                : Message.SentimentLabel.NEUTRAL;

        return new EmotionResult(dominantEmotion, confidence, sentimentScore, sentiment);
    }

    private double calculateSentimentScore(String text) {
        String[] words = text.split("\\s+");
        double totalScore = 0;
        int count = 0;

        for (String word : words) {
            String cleanWord = word.replaceAll("[^a-zA-Z]", "");
            if (POSITIVE_WORDS.containsKey(cleanWord)) {
                totalScore += POSITIVE_WORDS.get(cleanWord);
                count++;
            } else if (NEGATIVE_WORDS.containsKey(cleanWord)) {
                totalScore += NEGATIVE_WORDS.get(cleanWord);
                count++;
            }
        }

        return count > 0 ? totalScore / count : 0.0;
    }

    public record EmotionResult(
        Message.EmotionLabel emotion,
        double confidence,
        double sentimentScore,
        Message.SentimentLabel sentiment
    ) {}
}
