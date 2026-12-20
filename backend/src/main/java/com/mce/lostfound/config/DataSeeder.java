package com.mce.lostfound.config;

import com.mce.lostfound.entity.*;
import com.mce.lostfound.repository.ItemRepository;
import com.mce.lostfound.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedEnabled;

    public DataSeeder(
            UserRepository userRepository,
            ItemRepository itemRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:true}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.itemRepository = itemRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0 || itemRepository.count() > 0) {
            return;
        }

        User demo = userRepository.save(new User(
                "demo",
                "Riyan Ahmed",
                passwordEncoder.encode("demo123"),
                "9845012345"
        ));

        User ananya = userRepository.save(new User(
                "ananya.k",
                "Ananya Kulkarni",
                passwordEncoder.encode("campus123"),
                "9901234567"
        ));

        User karthik = userRepository.save(new User(
                "karthik.m",
                "Karthik Murthy",
                passwordEncoder.encode("campus123"),
                "9740987654"
        ));

        Instant now = Instant.now();

        itemRepository.save(buildItem(
                "Classic Analog Watch (Brown Leather)",
                "Cream-dial wristwatch with a stitched brown leather strap. Left on the concrete ledge near the Main Block parking after the afternoon lab session.",
                ItemType.FOUND,
                ItemCategory.ACCESSORIES,
                ItemStatus.OPEN,
                "Main Block Parking",
                demo,
                "/uploads/sample-watch.jpg",
                now.minus(3, ChronoUnit.HOURS)
        ));

        itemRepository.save(buildItem(
                "Wireless Earbuds in White Case",
                "Missing white charging case with both earbuds inside. Last used on the second-floor silent reading table in the Central Library.",
                ItemType.LOST,
                ItemCategory.ELECTRONICS,
                ItemStatus.OPEN,
                "Central Library, 2nd Floor",
                ananya,
                "/uploads/sample-earbuds.jpg",
                now.minus(9, ChronoUnit.HOURS)
        ));

        itemRepository.save(buildItem(
                "Hostel & Bike Keys on Teal Lanyard",
                "Four keys (two brass, two silver) attached to a teal woven lanyard. Found on the stone bench outside the Auditorium entrance.",
                ItemType.FOUND,
                ItemCategory.KEYS,
                ItemStatus.OPEN,
                "Auditorium Stone Bench",
                karthik,
                "/uploads/sample-keys.jpg",
                now.minus(1, ChronoUnit.DAYS)
        ));

        itemRepository.save(buildItem(
                "Forest Green Canvas Backpack",
                "Contains a steel water bottle and two semester spiral notebooks. Misplaced along the brick walkway leading toward the CS Department.",
                ItemType.LOST,
                ItemCategory.BAGS,
                ItemStatus.OPEN,
                "CS Department Walkway",
                demo,
                "/uploads/sample-backpack.jpg",
                now.minus(2, ChronoUnit.DAYS)
        ));

        itemRepository.save(buildItem(
                "Tortoiseshell Prescription Glasses",
                "Dark tortoiseshell frame spectacles left open on an Engineering Mechanics textbook near the Canteen courtyard seating area.",
                ItemType.FOUND,
                ItemCategory.ACCESSORIES,
                ItemStatus.RESOLVED,
                "College Canteen Courtyard",
                ananya,
                "/uploads/sample-glasses.jpg",
                now.minus(4, ChronoUnit.DAYS)
        ));

        itemRepository.save(buildItem(
                "MCE Student ID Card — 4MC22CS048",
                "Lost my blue campus ID card holder with library barcode slip somewhere between the Seminar Hall and the Basketball Court.",
                ItemType.LOST,
                ItemCategory.DOCUMENTS,
                ItemStatus.OPEN,
                "Seminar Hall / Basketball Court",
                karthik,
                null,
                now.minus(5, ChronoUnit.DAYS)
        ));
    }

    private Item buildItem(
            String title,
            String description,
            ItemType type,
            ItemCategory category,
            ItemStatus status,
            String location,
            User owner,
            String imageUrl,
            Instant createdAt) {
        Item item = new Item();
        item.setTitle(title);
        item.setDescription(description);
        item.setType(type);
        item.setCategory(category);
        item.setStatus(status);
        item.setLocation(location);
        item.setContact(owner.getContact());
        item.setImageUrl(imageUrl);
        item.setUser(owner);
        item.setReporter(owner.getFullName());
        item.setCreatedAt(createdAt);
        return item;
    }
}
