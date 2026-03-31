package com.emotiondetect.repository;

import com.emotiondetect.model.TelegramMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TelegramMemberRepository extends JpaRepository<TelegramMember, Long> {
    Optional<TelegramMember> findByTelegramUserId(Long telegramUserId);
    List<TelegramMember> findByGroupId(Long groupId);
    List<TelegramMember> findByGroupChatId(Long chatId);
}
