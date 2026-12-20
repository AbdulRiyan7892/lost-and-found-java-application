package com.mce.lostfound.controller;

import com.mce.lostfound.dto.ItemResponse;
import com.mce.lostfound.dto.StatsResponse;
import com.mce.lostfound.dto.StatusUpdateRequest;
import com.mce.lostfound.service.ItemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @GetMapping("/items")
    public List<ItemResponse> listItems(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q) {
        return itemService.getItems(type, category, status, q);
    }

    @GetMapping("/items/mine")
    public List<ItemResponse> listMyItems(Authentication authentication) {
        return itemService.getMyItems(authentication.getName());
    }

    @GetMapping("/items/{id}")
    public ItemResponse getItem(@PathVariable Long id) {
        return itemService.getItemById(id);
    }

    @PostMapping(value = "/items", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ItemResponse> createItem(
            Authentication authentication,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("type") String type,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam("location") String location,
            @RequestParam("contact") String contact,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        ItemResponse created = itemService.createItem(
                authentication.getName(), title, description, type, category, location, contact, image
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/items/{id}/status")
    public ItemResponse updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            Authentication authentication) {
        return itemService.updateStatus(id, request.status(), authentication.getName());
    }

    @DeleteMapping("/items/{id}")
    public Map<String, String> deleteItem(@PathVariable Long id, Authentication authentication) {
        itemService.deleteItem(id, authentication.getName());
        return Map.of("message", "Item deleted successfully.");
    }

    @GetMapping("/stats")
    public StatsResponse getStats() {
        return itemService.getStats();
    }
}
