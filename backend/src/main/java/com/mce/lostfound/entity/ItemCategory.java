package com.mce.lostfound.entity;

public enum ItemCategory {
    ELECTRONICS,
    ACCESSORIES,
    DOCUMENTS,
    KEYS,
    BAGS,
    OTHER;

    public static ItemCategory fromString(String value) {
        if (value == null || value.isBlank()) {
            return OTHER;
        }
        try {
            return ItemCategory.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return OTHER;
        }
    }
}
