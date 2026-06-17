package com.clothingbrand.ecommerce.service;

import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendWelcomeEmail(String recipient, String name) {
        log.info("Sending Welcome Email to: {}", recipient);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(recipient);
            helper.setSubject("Welcome to Lian Labels!");
            
            ClassPathResource resource = new ClassPathResource("templates/welcome-email.html");
            String content = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            content = content.replace("{{NAME}}", name != null ? name : "Shopper");
            
            helper.setText(content, true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send Welcome email", e);
        }
    }

    @Async
    public void sendPasswordResetEmail(String recipient, String resetLink) {
        log.info("Sending Password Reset Email to: {}", recipient);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(recipient);
            helper.setSubject("Reset Your Password - Lian Labels");
            
            ClassPathResource resource = new ClassPathResource("templates/reset-password-email.html");
            String content = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
            
            content = content.replace("{{RESET_LINK}}", resetLink);
            
            helper.setText(content, true);
            mailSender.send(message);
        } catch (Exception e) {
            log.error("Failed to send Password Reset email", e);
        }
    }
}
