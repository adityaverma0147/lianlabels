package com.clothingbrand.ecommerce.dto;

import com.clothingbrand.ecommerce.model.Role;
import com.clothingbrand.ecommerce.model.UserStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class UserDto {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private Role role;
    private UserStatus status;
    private LocalDateTime createdAt;
    private boolean emailVerified;
    private boolean phoneVerified;
}
