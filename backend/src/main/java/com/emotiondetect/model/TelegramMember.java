package com.emotiondetect.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "telegram_members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TelegramMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "telegram_user_id", unique = true, nullable = false)
    private Long telegramUserId;

    @Column(nullable = false)
    private String username;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "message_count")
    private Integer messageCount;

    @Column(name = "dominant_emotion")
    @Enumerated(EnumType.STRING)
    private Message.EmotionLabel dominantEmotion;

    @Column(name = "avg_sentiment_score")
    private Double avgSentimentScore;

    @Column(name = "joined_at")
    private LocalDateTime joinedAt;

    @Column(name = "last_seen")
    private LocalDateTime lastSeen;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private TelegramGroup group;

    @PrePersist
    protected void onCreate() {
        joinedAt = LocalDateTime.now();
        messageCount = 0;
    }
}
