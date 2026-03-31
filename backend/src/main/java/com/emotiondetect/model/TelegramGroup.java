package com.emotiondetect.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "telegram_groups")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TelegramGroup {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "chat_id", unique = true, nullable = false)
    private Long chatId;

    @Column(nullable = false)
    private String name;

    @Column(name = "member_count")
    private Integer memberCount;

    @Column(name = "is_active")
    private Boolean isActive;

    @Column(name = "bot_added_at")
    private LocalDateTime botAddedAt;

    @Column(name = "last_activity")
    private LocalDateTime lastActivity;

    @Column(name = "description")
    private String description;

    @OneToMany(mappedBy = "group", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Message> messages;

    @PrePersist
    protected void onCreate() {
        botAddedAt = LocalDateTime.now();
        lastActivity = LocalDateTime.now();
        isActive = true;
    }
}
