package com.mce.lostfound.service;

import com.mce.lostfound.dto.ItemResponse;
import com.mce.lostfound.dto.StatsResponse;
import com.mce.lostfound.entity.*;
import com.mce.lostfound.exception.ApiException;
import com.mce.lostfound.repository.ItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.regex.Pattern;

@Service
public class ItemService {

    private static final Pattern TEN_DIGIT_PHONE = Pattern.compile("^\\d{10}$");

    private final ItemRepository itemRepository;
    private final AuthService authService;
    private final FileStorageService fileStorageService;

    public ItemService(
            ItemRepository itemRepository,
            AuthService authService,
            FileStorageService fileStorageService) {
        this.itemRepository = itemRepository;
        this.authService = authService;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> getItems(String typeParam, String categoryParam, String statusParam, String query) {
        ItemType type = (typeParam == null || typeParam.isBlank() || typeParam.equalsIgnoreCase("all"))
                ? null : ItemType.fromString(typeParam);
        ItemCategory category = (categoryParam == null || categoryParam.isBlank() || categoryParam.equalsIgnoreCase("all"))
                ? null : ItemCategory.fromString(categoryParam);
        ItemStatus status = (statusParam == null || statusParam.isBlank() || statusParam.equalsIgnoreCase("all"))
                ? null : ItemStatus.fromString(statusParam);
        String trimmedQuery = (query == null || query.isBlank()) ? null : query.trim();

        return itemRepository.searchItems(type, category, status, trimmedQuery)
                .stream()
                .map(ItemResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> getMyItems(String username) {
        User user = authService.findByUsername(username);
        return itemRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(ItemResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public ItemResponse getItemById(Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found."));
        return ItemResponse.fromEntity(item);
    }

    @Transactional
    public ItemResponse createItem(
            String username,
            String title,
            String description,
            String type,
            String category,
            String location,
            String contact,
            MultipartFile image) {

        if (title == null || title.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Item title is required.");
        }
        if (description == null || description.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Item description is required.");
        }
        if (location == null || location.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Campus location is required.");
        }
        String cleanContact = contact == null ? "" : contact.trim();
        if (!TEN_DIGIT_PHONE.matcher(cleanContact).matches()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a valid 10-digit contact number.");
        }

        User user = authService.findByUsername(username);
        Item item = new Item();
        item.setTitle(title.trim());
        item.setDescription(description.trim());
        item.setType(ItemType.fromString(type));
        item.setCategory(ItemCategory.fromString(category));
        item.setStatus(ItemStatus.OPEN);
        item.setLocation(location.trim());
        item.setContact(cleanContact);
        item.setUser(user);
        item.setReporter(user.getFullName() != null && !user.getFullName().isBlank() ? user.getFullName() : user.getUsername());

        if (image != null && !image.isEmpty()) {
            item.setImageUrl(fileStorageService.storeImage(image));
        }

        return ItemResponse.fromEntity(itemRepository.save(item));
    }

    @Transactional
    public ItemResponse updateStatus(Long id, String statusValue, String username) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found."));

        User user = authService.findByUsername(username);
        if (!item.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only update items you reported.");
        }

        item.setStatus(ItemStatus.fromString(statusValue));
        return ItemResponse.fromEntity(itemRepository.save(item));
    }

    @Transactional
    public void deleteItem(Long id, String username) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Item not found."));

        User user = authService.findByUsername(username);
        if (!item.getUser().getId().equals(user.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete items you reported.");
        }

        String imageUrl = item.getImageUrl();
        itemRepository.delete(item);
        fileStorageService.deleteImageIfLocal(imageUrl);
    }

    @Transactional(readOnly = true)
    public StatsResponse getStats() {
        return new StatsResponse(
                itemRepository.count(),
                itemRepository.countByTypeAndStatus(ItemType.LOST, ItemStatus.OPEN),
                itemRepository.countByTypeAndStatus(ItemType.FOUND, ItemStatus.OPEN),
                itemRepository.countByStatus(ItemStatus.RESOLVED)
        );
    }
}
