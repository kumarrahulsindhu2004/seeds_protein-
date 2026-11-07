package com.ecommerce.ecommerce.auth.dto;

public record AuthResponse(String token, Long id, String name, String email, String role) {
}
