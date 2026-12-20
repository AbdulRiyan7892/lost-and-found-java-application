package com.mce.lostfound.dto;

import com.mce.lostfound.entity.Item;
import java.time.Instant;

public record ItemResponse(
    Long id,
    String title,
    String description,
    String type,
    String category,
    String status,
    String location,
    String contact,
    String imageUrl,
    Long userId,
    String reporter,
    Instant createdAt,
    Instant updatedAt
) {
    public static ItemResponse fromEntity(Item item) {
        return new ItemResponse(
            item.getId(),
            item.getTitle(),
            item.getDescription(),
            item.getType().name().toLowerCase(),
            item.getCategory().name().toLowerCase(),
            item.getStatus().name().toLowerCase(),
            item.getLocation(),
            item.getContact(),
            item.getImageUrl(),
            item.getUser().getId(),
            item.getReporter(),
            item.getCreatedAt(),
            item.getUpdatedAt()
        );
    }
}
