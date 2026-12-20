package com.mce.lostfound;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1",
    "app.seed.enabled=false",
    "app.upload.dir=./target/test-uploads"
})
class LostFoundApiTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullAuthAndItemLifecycle() throws Exception {
        // 1. Register user A
        String registerA = """
            {"username":"student_a","fullName":"Student A","password":"password123","contact":"9876543210"}
            """;
        MvcResult regResult = mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.username").value("student_a"))
                .andReturn();

        String tokenA = objectMapper.readTree(regResult.getResponse().getContentAsString()).get("token").asText();

        // 2. Duplicate registration returns 409
        mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerA))
                .andExpect(status().isConflict());

        // 3. Login user A
        mockMvc.perform(post("/api/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"student_a\",\"password\":\"password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());

        // 4. Create item with multipart image
        MockMultipartFile imageFile = new MockMultipartFile(
                "image", "calculator.png", "image/png", new byte[]{1, 2, 3, 4}
        );
        MvcResult createResult = mockMvc.perform(multipart("/api/items")
                        .file(imageFile)
                        .param("title", "Casio Scientific Calculator")
                        .param("description", "Found on desk 12 in Room 204")
                        .param("type", "found")
                        .param("category", "electronics")
                        .param("location", "Room 204")
                        .param("contact", "9876543210")
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Casio Scientific Calculator"))
                .andExpect(jsonPath("$.imageUrl").value(startsWith("/uploads/")))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long itemId = created.get("id").asLong();

        // 5. Public search finds it
        mockMvc.perform(get("/api/items").param("type", "found").param("q", "Casio"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(itemId));

        // 6. Stats reflect 1 active found item
        mockMvc.perform(get("/api/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.activeFound").value(1));

        // 7. Register user B and ensure they cannot delete user A's item
        MvcResult regB = mockMvc.perform(post("/api/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"student_b\",\"fullName\":\"Student B\",\"password\":\"password123\",\"contact\":\"9123456789\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        String tokenB = objectMapper.readTree(regB.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(delete("/api/items/" + itemId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isForbidden());

        // 8. Owner marks item resolved
        mockMvc.perform(patch("/api/items/" + itemId + "/status")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"resolved\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("resolved"));

        // 9. Owner deletes item
        mockMvc.perform(delete("/api/items/" + itemId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/items/" + itemId))
                .andExpect(status().isNotFound());
    }
}
