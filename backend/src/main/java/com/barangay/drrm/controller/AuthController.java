package com.barangay.drrm.controller;

import com.barangay.drrm.dto.AuthDtos.AuthResponse;
import com.barangay.drrm.dto.AuthDtos.LoginRequest;
import com.barangay.drrm.dto.AuthDtos.RegisterRequest;
import com.barangay.drrm.dto.AuthDtos.UserProfileResponse;
import com.barangay.drrm.security.AuthenticatedUser;
import com.barangay.drrm.security.SecurityUtils;
import com.barangay.drrm.service.ReliefEnrolmentService;
import com.barangay.drrm.service.UserProfileService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserProfileService userProfileService;

    private final ReliefEnrolmentService enrolment;

    public AuthController(UserProfileService userProfileService, ReliefEnrolmentService enrolment) {
        this.userProfileService = userProfileService;
        this.enrolment = enrolment;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        AuthResponse created = userProfileService.register(request);
        enrolment.sync(); // joins the open relief batch, if there is one
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(userProfileService.login(request));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserProfileResponse> me() {
        AuthenticatedUser current = SecurityUtils.requireCurrentUser();
        return ResponseEntity.ok(userProfileService.getProfile(current.userId()));
    }
}
