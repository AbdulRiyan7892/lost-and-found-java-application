package com.mce.lostfound.dto;

public record UserProfileResponse(
    Long id,
    String username,
    String fullName,
    String contact
) {}
