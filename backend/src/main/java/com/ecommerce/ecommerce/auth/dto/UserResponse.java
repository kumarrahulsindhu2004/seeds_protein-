package com.ecommerce.ecommerce.auth.dto;

public record UserResponse(Long id, String name, String email, String phone, String role) {
}
