package com.emotiondetect.repository;

import com.emotiondetect.model.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByChatIdOrderByCreatedAtDesc(Long chatId);

    Page<Message> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<Message> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT m.emotion, COUNT(m) as count FROM Message m GROUP BY m.emotion ORDER BY count DESC")
    List<Object[]> countByEmotion();

    @Query("SELECT m.emotion, COUNT(m) as count FROM Message m WHERE m.chatId = :chatId GROUP BY m.emotion")
    List<Object[]> countByEmotionForGroup(@Param("chatId") Long chatId);

    @Query("SELECT m.telegramUsername, COUNT(m) as count, m.emotion FROM Message m WHERE m.chatId = :chatId GROUP BY m.telegramUsername, m.emotion ORDER BY count DESC")
    List<Object[]> getTopMembersByMessage(@Param("chatId") Long chatId);

    @Query("SELECT CAST(m.createdAt AS date), m.emotion, COUNT(m) FROM Message m WHERE m.createdAt >= :since GROUP BY CAST(m.createdAt AS date), m.emotion ORDER BY 1 ASC")
    List<Object[]> getEmotionTrend(@Param("since") LocalDateTime since);

    @Query("SELECT m.chatName, COUNT(m) as count FROM Message m GROUP BY m.chatName ORDER BY count DESC")
    List<Object[]> getMessageCountByGroup();

    @Query("SELECT m.sentiment, COUNT(m) as count FROM Message m GROUP BY m.sentiment")
    List<Object[]> countBySentiment();

    @Query("SELECT m FROM Message m WHERE m.telegramUserId = :userId ORDER BY m.createdAt DESC")
    List<Message> findByTelegramUserId(@Param("userId") Long userId);

    @Query("SELECT AVG(m.sentimentScore) FROM Message m WHERE m.chatId = :chatId")
    Double getAvgSentimentForGroup(@Param("chatId") Long chatId);

    Long countByChatId(Long chatId);

    Long countByCreatedAtAfter(LocalDateTime after);

    @Query("SELECT m FROM Message m WHERE LOWER(m.text) LIKE LOWER(CONCAT('%', :query, '%')) ORDER BY m.createdAt DESC")
    List<Message> searchByText(@Param("query") String query);
}