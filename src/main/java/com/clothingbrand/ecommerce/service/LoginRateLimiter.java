package com.clothingbrand.ecommerce.service;

import org.springframework.stereotype.Component;

import java.util.concurrent.ConcurrentHashMap;

// Tracks failed login attempts by email
// Allows 5 failed attempts per hour sliding window
@Component
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final long WINDOW_MS = 60 * 60 * 1000L; // 1 hour

    private final ConcurrentHashMap<String, AttemptData> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String email) {
        if (email == null) return false;
        AttemptData data = attempts.get(email.toLowerCase());
        if (data == null) return false;
        if (isExpired(data)) {
            attempts.remove(email.toLowerCase());
            return false;
        }
        return data.count >= MAX_ATTEMPTS;
    }

    public void recordFailure(String email) {
        if (email == null) return;
        attempts.compute(email.toLowerCase(), (key, data) -> {
            if (data == null || isExpired(data)) {
                return new AttemptData(1, System.currentTimeMillis());
            }
            data.count++;
            return data;
        });
    }

    public void recordSuccess(String email) {
        if (email == null) return;
        attempts.remove(email.toLowerCase());
    }

    public int getRemainingAttempts(String email) {
        if (email == null) return MAX_ATTEMPTS;
        AttemptData data = attempts.get(email.toLowerCase());
        if (data == null || isExpired(data)) return MAX_ATTEMPTS;
        return Math.max(0, MAX_ATTEMPTS - data.count);
    }

    /** Returns how many seconds remain in the block window */
    public long getRetryAfterSeconds(String email) {
        if (email == null) return 0;
        AttemptData data = attempts.get(email.toLowerCase());
        if (data == null) return 0;
        long elapsed = System.currentTimeMillis() - data.windowStart;
        return Math.max(0, (WINDOW_MS - elapsed) / 1000);
    }

    private boolean isExpired(AttemptData data) {
        return System.currentTimeMillis() - data.windowStart > WINDOW_MS;
    }

    private static class AttemptData {
        int count;
        long windowStart;

        AttemptData(int count, long windowStart) {
            this.count = count;
            this.windowStart = windowStart;
        }
    }
}
