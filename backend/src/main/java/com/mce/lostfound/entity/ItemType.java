package com.mce.lostfound.entity;

public enum ItemType {
    LOST,
    FOUND;

    public static ItemType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Item type is required (lost or found)");
        }
        return switch (value.trim().toUpperCase()) {
            case "LOST" -> LOST;
            case "FOUND" -> FOUND;
            default -> throw new IllegalArgumentException("Invalid item type: " + value + ". Expected 'lost' or 'found'.");
        };
    }
}
