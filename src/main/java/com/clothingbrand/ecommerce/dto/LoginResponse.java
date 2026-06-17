package com.clothingbrand.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

// FIX [S5] — separate login response that does NOT include the JWT token in the body
// The token is delivered via HttpOnly cookie set in the response header
@Getter
@Setter
@AllArgsConstructor
public class LoginResponse {
    private Long id;
    private String email;
    private List<String> roles;
}
