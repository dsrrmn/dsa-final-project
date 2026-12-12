package com.barangay.drrm.security;

import com.barangay.drrm.model.UserRole;

import java.util.UUID;

/** Authenticated principal extracted from a verified Bearer JWT. */
public record AuthenticatedUser(
        UUID userId,
        String email,
        UserRole role) {

    public boolean isAdmin() {
        return role == UserRole.ADMIN;
    }

    public boolean isMayor() {
        return role == UserRole.MAYOR;
    }

    public boolean isAdminOrMayor() {
        return role == UserRole.ADMIN || role == UserRole.MAYOR;
    }
}
