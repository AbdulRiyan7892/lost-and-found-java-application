package com.mce.lostfound.dto;

public record AuthResponse(
    String token,
    UserProfileResponse user
) {}
