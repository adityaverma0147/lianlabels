package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.model.User;
import com.clothingbrand.ecommerce.repository.UserRepository;
import com.clothingbrand.ecommerce.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;
import java.util.Map;

import java.util.Optional;
import com.clothingbrand.ecommerce.service.CloudinaryService;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Optional<User> user = userRepository.findById(userDetails.getId());

        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        }

        return ResponseEntity.notFound().build();
    }

    private final CloudinaryService cloudinaryService;

    @PostMapping("/profile-image")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> uploadProfileImage(@RequestParam("file") MultipartFile file, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Optional<User> userOpt = userRepository.findById(userDetails.getId());

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        try {
            // Validate the user's existing image and delete it if it's from Cloudinary
            User user = userOpt.get();
            if (user.getProfileImageUrl() != null && user.getProfileImageUrl().contains("res.cloudinary.com")) {
                cloudinaryService.deleteImageByUrl(user.getProfileImageUrl());
            }

            // Upload the new image using Cloudinary Service
            String url = cloudinaryService.uploadImage(file, "user-avatars");
            
            user.setProfileImageUrl(url);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Profile image uploaded successfully", "url", user.getProfileImageUrl()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to upload image: " + e.getMessage()));
        }
    }

    @org.springframework.web.bind.annotation.PutMapping("/profile")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> updateProfile(@org.springframework.web.bind.annotation.RequestBody ProfileUpdateRequest request, Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Optional<User> userOpt = userRepository.findById(userDetails.getId());

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setGender(request.getGender());
        user.setProfileImageUrl(request.getProfileImageUrl());

        userRepository.save(user);
        return ResponseEntity.ok(user);
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<?> deleteAccount(Authentication authentication) {
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        Optional<User> userOpt = userRepository.findById(userDetails.getId());

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        try {
            userRepository.delete(user);
        } catch (Exception e) {
            // Soft delete if foreign key constraints fail
            user.setStatus(com.clothingbrand.ecommerce.model.UserStatus.DELETED);
            // Optionally randomize email so they can register again
            user.setEmail(user.getEmail() + "_deleted_" + System.currentTimeMillis());
            userRepository.save(user);
        }
        
        return ResponseEntity.ok().build();
    }

    @lombok.Data
    public static class ProfileUpdateRequest {
        private String firstName;
        private String lastName;
        private String phoneNumber;
        private String gender;
        private String profileImageUrl;
    }
}
