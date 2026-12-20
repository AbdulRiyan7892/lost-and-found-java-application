package com.mce.lostfound.dto;

public record StatsResponse(
    long totalItems,
    long activeLost,
    long activeFound,
    long resolvedItems
) {}
