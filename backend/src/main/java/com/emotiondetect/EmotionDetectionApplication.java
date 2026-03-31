package com.emotiondetect;

import com.emotiondetect.service.TelegramBotService;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.telegram.telegrambots.meta.TelegramBotsApi;
import org.telegram.telegrambots.meta.exceptions.TelegramApiException;
import org.telegram.telegrambots.updatesreceivers.DefaultBotSession;

@SpringBootApplication
@EnableScheduling
@EnableAsync
public class EmotionDetectionApplication {

    public static void main(String[] args) {
        ApplicationContext ctx = SpringApplication.run(EmotionDetectionApplication.class, args);

        // Manually register Telegram bot
        try {
            TelegramBotsApi botsApi = new TelegramBotsApi(DefaultBotSession.class);
            TelegramBotService botService = ctx.getBean(TelegramBotService.class);
            botsApi.registerBot(botService);
            System.out.println("=== Telegram Bot Registered Successfully: " + botService.getBotUsername() + " ===");
        } catch (TelegramApiException e) {
            System.err.println("=== Telegram Bot Registration FAILED: " + e.getMessage() + " ===");
        }
    }
}