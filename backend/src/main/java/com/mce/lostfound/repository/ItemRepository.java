package com.mce.lostfound.repository;

import com.mce.lostfound.entity.Item;
import com.mce.lostfound.entity.ItemCategory;
import com.mce.lostfound.entity.ItemStatus;
import com.mce.lostfound.entity.ItemType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findAllByOrderByCreatedAtDesc();

    List<Item> findByUserIdOrderByCreatedAtDesc(Long userId);

    long countByTypeAndStatus(ItemType type, ItemStatus status);

    long countByStatus(ItemStatus status);

    long countByType(ItemType type);

    @Query("""
        SELECT i FROM Item i
        WHERE (:type IS NULL OR i.type = :type)
          AND (:category IS NULL OR i.category = :category)
          AND (:status IS NULL OR i.status = :status)
          AND (:query IS NULL OR :query = '' OR
               LOWER(i.title) LIKE LOWER(CONCAT('%', :query, '%')) OR
               LOWER(i.description) LIKE LOWER(CONCAT('%', :query, '%')) OR
               LOWER(i.location) LIKE LOWER(CONCAT('%', :query, '%')) OR
               LOWER(i.reporter) LIKE LOWER(CONCAT('%', :query, '%')))
        ORDER BY i.createdAt DESC
    """)
    List<Item> searchItems(
        @Param("type") ItemType type,
        @Param("category") ItemCategory category,
        @Param("status") ItemStatus status,
        @Param("query") String query
    );
}
