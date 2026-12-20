package com.mce.lostfound.entity;

public enum ItemStatus {
    OPEN,
    RESOLVED;

    public static ItemStatus fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Status is required (open or resolved)");
        }
        return switch (value.trim().toUpperCase()) {
            case "OPEN" -> OPEN;
            case "RESOLVED" -> RESOLVED;
            default -> throw new IllegalArgumentException("Invalid status: " + value + ". Expected 'open' or 'resolved'.");
        };
    }
}
