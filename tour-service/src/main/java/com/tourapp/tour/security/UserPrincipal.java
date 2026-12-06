package com.tourapp.tour.security;

public class UserPrincipal {
    private final Long userId;
    private final String email;
    private final String role;
    private final String fullName;

    public UserPrincipal(Long userId, String email, String role, String fullName) {
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.fullName = fullName;
    }

    public Long getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getFullName() {
        return fullName;
    }
}

