package com.clothingbrand.ecommerce.controller;

import com.clothingbrand.ecommerce.dto.*;
import com.clothingbrand.ecommerce.model.BlacklistedToken;
import com.clothingbrand.ecommerce.model.PasswordResetToken;
import com.clothingbrand.ecommerce.model.PendingUser;
import com.clothingbrand.ecommerce.model.Role;
import com.clothingbrand.ecommerce.model.User;
import com.clothingbrand.ecommerce.model.UserStatus;
import com.clothingbrand.ecommerce.repository.BlacklistedTokenRepository;
import com.clothingbrand.ecommerce.repository.PasswordResetTokenRepository;
import com.clothingbrand.ecommerce.repository.PendingUserRepository;
import com.clothingbrand.ecommerce.repository.UserRepository;
import com.clothingbrand.ecommerce.security.CustomUserDetails;
import com.clothingbrand.ecommerce.security.JwtUtils;
import com.clothingbrand.ecommerce.service.EmailService;
import com.clothingbrand.ecommerce.service.LoginRateLimiter;
import com.clothingbrand.ecommerce.service.OtpService;
import com.clothingbrand.ecommerce.service.PhoneNumberValidator;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PendingUserRepository pendingUserRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder encoder;
    private final JwtUtils jwtUtils;
    private final OtpService otpService;
    private final EmailService emailService;
    private final PhoneNumberValidator phoneNumberValidator;
    private final BlacklistedTokenRepository blacklistedTokenRepository;
    private final LoginRateLimiter rateLimiter;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(
            @Valid @RequestBody LoginRequest loginRequest,
            HttpServletRequest request) {

        String email = loginRequest.getEmail();
        if (rateLimiter.isBlocked(email)) {
            long retryAfter = rateLimiter.getRetryAfterSeconds(email);
            long minutes = retryAfter / 60;
            return ResponseEntity.status(429)
                    .header("Retry-After", String.valueOf(retryAfter))
                    .body(new MessageResponse("Too many failed attempts. Account locked. Try again in " + minutes + " minutes."));
        }

        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            rateLimiter.recordSuccess(email);

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
            List<String> roles = userDetails.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList());

            ResponseCookie jwtCookie = jwtUtils.generateJwtCookie(jwt);

            return ResponseEntity.ok()
                    .header(HttpHeaders.SET_COOKIE, jwtCookie.toString())
                    .body(new LoginResponse(userDetails.getId(), userDetails.getUsername(), roles));

        } catch (BadCredentialsException e) {
            rateLimiter.recordFailure(email);
            int remaining = rateLimiter.getRemainingAttempts(email);
            if (remaining <= 0) {
                return ResponseEntity.status(429)
                        .body(new MessageResponse("Too many failed attempts. Account locked for 1 hour."));
            }
            return ResponseEntity.status(401)
                    .body(new MessageResponse("Invalid email or password. You have " + remaining + " attempts remaining."));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(new MessageResponse("This email is already registered. Please sign in instead."));
        }

        String formattedPhone = null;
        if (StringUtils.hasText(signUpRequest.getPhoneNumber())) {
            if (!phoneNumberValidator.isValid(signUpRequest.getPhoneNumber(), "US")) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Error: Invalid phone number format!"));
            }
            formattedPhone = phoneNumberValidator.format(signUpRequest.getPhoneNumber(), "US");
            if (userRepository.existsByPhoneNumber(formattedPhone)) {
                return ResponseEntity.badRequest()
                        .body(new MessageResponse("Error: Phone number is already in use!"));
            }
        }

        // Store in PendingUser
        Optional<PendingUser> existingPending = pendingUserRepository.findByEmail(signUpRequest.getEmail());
        PendingUser pendingUser = existingPending.orElseGet(PendingUser::new);

        pendingUser.setFirstName(signUpRequest.getFirstName());
        pendingUser.setLastName(signUpRequest.getLastName());
        pendingUser.setEmail(signUpRequest.getEmail());
        pendingUser.setPassword(encoder.encode(signUpRequest.getPassword()));
        pendingUser.setPhoneNumber(formattedPhone);
        
        // OTP logic (the OTP gets generated and sent via OtpService which stores its own token)
        // Here we just set a dummy OTP or we can refactor OtpService. We will keep OtpService.
        pendingUser.setOtp("PENDING"); 
        pendingUser.setOtpExpiry(LocalDateTime.now().plusMinutes(10));
        
        pendingUserRepository.save(pendingUser);
        
        otpService.generateAndSendOtp(signUpRequest.getEmail(), "EMAIL");

        return ResponseEntity.ok(new MessageResponse("User details saved temporarily! Check email for OTP."));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@Valid @RequestBody VerifyEmailRequest verifyRequest) {
        Optional<PendingUser> pendingOptional = pendingUserRepository.findByEmail(verifyRequest.getEmail());
        if (pendingOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Registration not found or expired."));
        }

        if (otpService.validateOtp(verifyRequest.getEmail(), verifyRequest.getOtp())) {
            PendingUser pendingUser = pendingOptional.get();

            User user = User.builder()
                    .firstName(pendingUser.getFirstName())
                    .lastName(pendingUser.getLastName())
                    .email(pendingUser.getEmail())
                    .password(pendingUser.getPassword())
                    .phoneNumber(pendingUser.getPhoneNumber())
                    .role(Role.ROLE_CUSTOMER)
                    .emailVerified(true)
                    .phoneVerified(false)
                    .status(UserStatus.ACTIVE)
                    .build();

            userRepository.save(user);
            pendingUserRepository.delete(pendingUser);

            emailService.sendWelcomeEmail(user.getEmail(), user.getFirstName());

            return ResponseEntity.ok(new MessageResponse("Email verified successfully! You can now log in."));
        }
        return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid or expired OTP."));
    }

    @PostMapping("/resend-otp")
    public ResponseEntity<?> resendOtp(@Valid @RequestBody VerifyEmailRequest request) {
        Optional<PendingUser> pendingOptional = pendingUserRepository.findByEmail(request.getEmail());
        if (pendingOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Registration not found. Please register again."));
        }
        
        otpService.generateAndSendOtp(request.getEmail(), "EMAIL");
        return ResponseEntity.ok(new MessageResponse("A new OTP has been sent to your email."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        Optional<User> userOptional = userRepository.findByEmail(request.getEmail());
        
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            // Clear existing tokens
            passwordResetTokenRepository.deleteByUser(user);

            String token = UUID.randomUUID().toString();
            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .token(token)
                    .user(user)
                    .expiryDate(LocalDateTime.now().plusMinutes(15))
                    .build();

            passwordResetTokenRepository.save(resetToken);

            String resetLink = "http://localhost:3000/reset-password?token=" + token;
            emailService.sendPasswordResetEmail(user.getEmail(), resetLink);
        }

        return ResponseEntity.ok(new MessageResponse("If your email is registered, a password reset link has been sent."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        Optional<PasswordResetToken> tokenOptional = passwordResetTokenRepository.findByToken(request.getToken());

        if (tokenOptional.isEmpty()) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Invalid password reset token."));
        }

        PasswordResetToken resetToken = tokenOptional.get();
        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            passwordResetTokenRepository.delete(resetToken);
            return ResponseEntity.badRequest().body(new MessageResponse("Error: Password reset token has expired."));
        }

        User user = resetToken.getUser();
        user.setPassword(encoder.encode(request.getNewPassword()));
        userRepository.save(user);

        passwordResetTokenRepository.delete(resetToken);

        return ResponseEntity.ok(new MessageResponse("Password has been reset successfully."));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(HttpServletRequest request) {
        String token = jwtUtils.getJwtFromCookie(request);
        if (StringUtils.hasText(token)) {
            blacklistedTokenRepository.save(
                    new BlacklistedToken(token, LocalDateTime.now().plusDays(1)));
        }
        ResponseCookie clearCookie = jwtUtils.clearJwtCookie();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, clearCookie.toString())
                .body(new MessageResponse("Logged out successfully."));
    }
}
