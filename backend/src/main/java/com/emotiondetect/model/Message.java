package com.emotiondetect.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String text;

    @Column(name = "telegram_message_id")
    private Long telegramMessageId;

    @Column(name = "telegram_user_id")
    private Long telegramUserId;

    @Column(name = "telegram_username")
    private String telegramUsername;

    @Column(name = "telegram_first_name")
    private String telegramFirstName;

    @Column(name = "chat_id")
    private Long chatId;

    @Column(name = "chat_name")
    private String chatName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EmotionLabel emotion;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(name = "sentiment_score")
    private Double sentimentScore;

    @Enumerated(EnumType.STRING)
    private SentimentLabel sentiment;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "source")
    private String source; // "TELEGRAM" or "MANUAL"

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private TelegramGroup group;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public enum EmotionLabel {
        HAPPINESS, SADNESS, ANGER, FEAR, SURPRISE, DISGUST, NEUTRAL
    }

    public enum SentimentLabel {
        POSITIVE, NEGATIVE, NEUTRAL
    }
}
