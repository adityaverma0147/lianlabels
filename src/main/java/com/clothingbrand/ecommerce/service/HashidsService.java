package com.clothingbrand.ecommerce.service;

import org.hashids.Hashids;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HashidsService {

    private final Hashids hashids;

    public HashidsService(@Value("${app.hashids.salt:lian-labels-secure-salt}") String salt) {
        // use a minimum length of 5 for the hash
        this.hashids = new Hashids(salt, 5);
    }

    public String encode(Long id) {
        if (id == null) return null;
        return hashids.encode(id);
    }

    public Long decode(String hash) {
        if (hash == null || hash.trim().isEmpty()) return null;
        long[] decoded = hashids.decode(hash);
        if (decoded != null && decoded.length > 0) {
            return decoded[0];
        }
        return null;
    }

    public String generateSlug(String name, Long id) {
        if (name == null || id == null) return null;
        String slugName = name.toLowerCase()
            .replaceAll("[^a-z0-9\\s-]", "")
            .trim()
            .replaceAll("\\s+", "-");
        return slugName + "-" + encode(id);
    }

    public Long extractIdFromSlug(String slug) {
        if (slug == null || slug.trim().isEmpty()) return null;
        try {
            return Long.parseLong(slug);
        } catch (NumberFormatException e) {
            // Not a raw number, decode the hash
        }
        if (!slug.contains("-")) {
            return decode(slug);
        }
        String[] parts = slug.split("-");
        String hash = parts[parts.length - 1];
        return decode(hash);
    }
}
