package com.emotiondetect.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.emotiondetect.model.Message;
import java.util.*;

@Service
@Slf4j
public class EmotionAnalysisService {

    @Value("${ml.service.url:http://localhost:8001}")
    private String mlServiceUrl;

    private final WebClient webClient;

    public EmotionAnalysisService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    // ── Negation words ──────────────────────────────────────────────
    private static final Set<String> NEGATIONS = new HashSet<>(Arrays.asList(
        "not", "no", "never", "neither", "nor", "cannot", "can't",
        "won't", "don't", "doesn't", "didn't", "isn't", "aren't",
        "wasn't", "weren't", "hardly", "barely", "scarcely"
    ));

    // ── Emotion keywords ────────────────────────────────────────────
    private static final Map<Message.EmotionLabel, List<String>> EMOTION_KEYWORDS = new HashMap<>();

    static {
        EMOTION_KEYWORDS.put(Message.EmotionLabel.HAPPINESS, Arrays.asList(
            "happy", "happiness", "joy", "joyful", "excited", "exciting", "amazing", "wonderful",
            "great", "love", "fantastic", "excellent", "brilliant", "awesome", "delighted",
            "glad", "cheerful", "thrilled", "ecstatic", "good", "nice", "pleasant",
            "pleased", "grateful", "thankful", "blessed", "lucky", "perfect", "superb",
            "enjoyed", "enjoy", "fun", "laugh", "laughing", "smile", "smiling",
            "not bad", "not too bad", "not so bad", "not terrible", "not awful",
            "pretty good", "quite good", "fairly good", "doing well", "feeling good",
            "😊", "😄", "😁", "❤️", "🎉", "😍", "🥰", "😀", "🙂"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.SADNESS, Arrays.asList(
            "sad", "sadness", "unhappy", "depressed", "depression", "crying", "cry",
            "tears", "grief", "sorrow", "heartbroken", "miserable", "lonely", "alone",
            "devastated", "disappointed", "disappointment", "hopeless", "gloomy",
            "mourning", "mourn", "lost", "miss", "missing", "hurt", "pain", "suffering",
            "😢", "😭", "💔", "😞", "😔", "🥺"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.ANGER, Arrays.asList(
            "angry", "anger", "furious", "fury", "rage", "mad", "hate", "hatred",
            "outraged", "outrage", "infuriated", "irritated", "irritating", "annoyed",
            "annoying", "frustrated", "frustrating", "frustration", "hostile", "livid",
            "enraged", "disgusted", "unfair", "ridiculous", "stupid", "idiot", "fool",
            "😠", "😡", "🤬", "👊", "🔥"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.FEAR, Arrays.asList(
            "scared", "scare", "afraid", "terrified", "terror", "fearful", "fear",
            "anxious", "anxiety", "worried", "worry", "nervous", "nervousness",
            "panic", "panicking", "dread", "dreading", "horror", "frightened",
            "fright", "phobia", "nightmare", "threat", "dangerous", "unsafe",
            "😨", "😱", "😰", "😟", "🥶"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.SURPRISE, Arrays.asList(
            "surprised", "surprise", "shocked", "shock", "astonished", "astonishing",
            "amazed", "amazing", "unexpected", "unbelievable", "unbelievably",
            "wow", "omg", "oh my", "whoa", "incredible", "incredibly", "stunning",
            "speechless", "suddenly", "sudden", "never expected", "cant believe",
            "can't believe", "no way",
            "😲", "😯", "🤯", "😮"
        ));
        EMOTION_KEYWORDS.put(Message.EmotionLabel.DISGUST, Arrays.asList(
            "disgusting", "disgust", "gross", "revolting", "revolted", "horrible",
            "awful", "terrible", "nasty", "vile", "repulsive", "appalling",
            "yuck", "ugh", "eww", "filthy", "dirty", "rotten", "pathetic",
            "🤢", "🤮", "😖", "😣"
        ));
    }

    // ── Sentiment words ─────────────────────────────────────────────
    private static final Map<String, Double> SENTIMENT_WORDS = new HashMap<>();

    static {
        // Positive
        SENTIMENT_WORDS.put("good", 0.6);
        SENTIMENT_WORDS.put("great", 0.8);
        SENTIMENT_WORDS.put("excellent", 0.9);
        SENTIMENT_WORDS.put("wonderful", 0.85);
        SENTIMENT_WORDS.put("amazing", 0.85);
        SENTIMENT_WORDS.put("fantastic", 0.9);
        SENTIMENT_WORDS.put("awesome", 0.85);
        SENTIMENT_WORDS.put("perfect", 0.9);
        SENTIMENT_WORDS.put("happy", 0.8);
        SENTIMENT_WORDS.put("love", 0.85);
        SENTIMENT_WORDS.put("nice", 0.6);
        SENTIMENT_WORDS.put("beautiful", 0.8);
        SENTIMENT_WORDS.put("brilliant", 0.85);
        SENTIMENT_WORDS.put("best", 0.8);
        SENTIMENT_WORDS.put("fun", 0.7);
        SENTIMENT_WORDS.put("enjoy", 0.7);
        SENTIMENT_WORDS.put("glad", 0.7);
        SENTIMENT_WORDS.put("pleased", 0.65);
        SENTIMENT_WORDS.put("grateful", 0.75);
        SENTIMENT_WORDS.put("thankful", 0.7);
        // Negative
        SENTIMENT_WORDS.put("bad", -0.6);
        SENTIMENT_WORDS.put("terrible", -0.85);
        SENTIMENT_WORDS.put("awful", -0.8);
        SENTIMENT_WORDS.put("horrible", -0.85);
        SENTIMENT_WORDS.put("hate", -0.85);
        SENTIMENT_WORDS.put("worst", -0.9);
        SENTIMENT_WORDS.put("disgusting", -0.8);
        SENTIMENT_WORDS.put("angry", -0.75);
        SENTIMENT_WORDS.put("sad", -0.7);
        SENTIMENT_WORDS.put("fear", -0.7);
        SENTIMENT_WORDS.put("scared", -0.75);
        SENTIMENT_WORDS.put("pain", -0.65);
        SENTIMENT_WORDS.put("horrible", -0.85);
        SENTIMENT_WORDS.put("ugly", -0.7);
        SENTIMENT_WORDS.put("stupid", -0.75);
        SENTIMENT_WORDS.put("boring", -0.5);
        SENTIMENT_WORDS.put("waste", -0.6);
    }

    // ── Negation phrases that flip to positive ───────────────────────
    private static final Map<String, Message.EmotionLabel> NEGATION_PHRASES = new LinkedHashMap<>();

    static {
        NEGATION_PHRASES.put("not bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not too bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not so bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not terrible", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not awful", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not unhappy", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not sad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not angry", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not scared", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not worried", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not disappointed", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("don't feel bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("doesn't feel bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not feeling bad", Message.EmotionLabel.HAPPINESS);
        NEGATION_PHRASES.put("not happy", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not good", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not great", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not happy", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not okay", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not ok", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not fine", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not well", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("not doing well", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("don't feel good", Message.EmotionLabel.SADNESS);
        NEGATION_PHRASES.put("doesn't feel good", Message.EmotionLabel.SADNESS);
    }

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
        String lower = text.toLowerCase().trim();

        // ── Step 1: Check negation phrases first ──────────────────
        for (Map.Entry<String, Message.EmotionLabel> entry : NEGATION_PHRASES.entrySet()) {
            if (lower.contains(entry.getKey())) {
                double sentimentScore = entry.getValue() == Message.EmotionLabel.HAPPINESS ? 0.5 : -0.5;
                Message.SentimentLabel sentiment = entry.getValue() == Message.EmotionLabel.HAPPINESS
                    ? Message.SentimentLabel.POSITIVE
                    : Message.SentimentLabel.NEGATIVE;
                return new EmotionResult(entry.getValue(), 0.78, sentimentScore, sentiment);
            }
        }

        // ── Step 2: Tokenize with negation window ─────────────────
        String[] tokens = lower.split("\\s+");
        Map<Message.EmotionLabel, Double> emotionScores = new EnumMap<>(Message.EmotionLabel.class);
        for (Message.EmotionLabel e : Message.EmotionLabel.values()) emotionScores.put(e, 0.0);

        for (int i = 0; i < tokens.length; i++) {
            String word = tokens[i].replaceAll("[^a-zA-Z]", "");
            boolean negated = false;

            // Check if previous 1-2 words are negations
            if (i > 0 && NEGATIONS.contains(tokens[i - 1].replaceAll("[^a-zA-Z]", ""))) negated = true;
            if (i > 1 && NEGATIONS.contains(tokens[i - 2].replaceAll("[^a-zA-Z]", ""))) negated = true;

            for (Map.Entry<Message.EmotionLabel, List<String>> entry : EMOTION_KEYWORDS.entrySet()) {
                if (entry.getValue().contains(word)) {
                    Message.EmotionLabel detected = entry.getKey();
                    if (negated) {
                        // Flip emotion on negation
                        detected = flipEmotion(detected);
                    }
                    emotionScores.merge(detected, 1.0, Double::sum);
                }
            }
        }

        // ── Step 3: Find dominant emotion ────────────────────────
        Message.EmotionLabel dominant = Message.EmotionLabel.NEUTRAL;
        double maxScore = 0;
        for (Map.Entry<Message.EmotionLabel, Double> e : emotionScores.entrySet()) {
            if (e.getValue() > maxScore) {
                maxScore = e.getValue();
                dominant = e.getKey();
            }
        }

        double total = emotionScores.values().stream().mapToDouble(Double::doubleValue).sum();
        double confidence = total > 0 ? Math.min(0.95, Math.max(0.50, maxScore / total)) : 0.50;

        // ── Step 4: Sentiment score ───────────────────────────────
        double sentimentScore = calculateSentiment(tokens);
        Message.SentimentLabel sentiment = sentimentScore > 0.1
            ? Message.SentimentLabel.POSITIVE
            : sentimentScore < -0.1
                ? Message.SentimentLabel.NEGATIVE
                : Message.SentimentLabel.NEUTRAL;

        return new EmotionResult(dominant, confidence, sentimentScore, sentiment);
    }

    private Message.EmotionLabel flipEmotion(Message.EmotionLabel emotion) {
        return switch (emotion) {
            case HAPPINESS -> Message.EmotionLabel.SADNESS;
            case SADNESS   -> Message.EmotionLabel.HAPPINESS;
            case ANGER     -> Message.EmotionLabel.HAPPINESS;
            case FEAR      -> Message.EmotionLabel.HAPPINESS;
            case DISGUST   -> Message.EmotionLabel.HAPPINESS;
            default        -> Message.EmotionLabel.NEUTRAL;
        };
    }

    private double calculateSentiment(String[] tokens) {
        double total = 0;
        int count = 0;
        for (int i = 0; i < tokens.length; i++) {
            String word = tokens[i].replaceAll("[^a-zA-Z]", "");
            if (SENTIMENT_WORDS.containsKey(word)) {
                double score = SENTIMENT_WORDS.get(word);
                boolean negated = false;
                if (i > 0 && NEGATIONS.contains(tokens[i - 1].replaceAll("[^a-zA-Z]", ""))) negated = true;
                if (i > 1 && NEGATIONS.contains(tokens[i - 2].replaceAll("[^a-zA-Z]", ""))) negated = true;
                total += negated ? -score : score;
                count++;
            }
        }
        return count > 0 ? Math.max(-1.0, Math.min(1.0, total / count)) : 0.0;
    }

    public record EmotionResult(
        Message.EmotionLabel emotion,
        double confidence,
        double sentimentScore,
        Message.SentimentLabel sentiment
    ) {}
}