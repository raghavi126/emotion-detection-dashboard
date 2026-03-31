package com.emotiondetect.repository;

import com.emotiondetect.model.TelegramGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface TelegramGroupRepository extends JpaRepository<TelegramGroup, Long> {
    Optional<TelegramGroup> findByChatId(Long chatId);
    List<TelegramGroup> findByIsActiveTrue();
    long countByIsActiveTrue();
}
