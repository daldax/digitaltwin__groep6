package com.digitaltwin_test2.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import java.util.Map;
import java.util.List;
import org.springframework.http.MediaType;
import com.digitaltwin_test2.dto.OllamaChatResponse;

@Service
public class AiService {

    private final RestClient restClient;

    // constructor
    public AiService(@Value("${ollama.base-url}") String baseUrl)
    {
        this.restClient = RestClient.create(baseUrl);
    }

    // get all current existing models from ollama
    public String getModels() {
        return restClient.get()
                .uri("/api/tags")
                .retrieve()
                .body(String.class);
    }

    public String chat(String model, String message) {

        // structuring like ollama expects to receive
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of(
                                "role", "user",
                                "content", message
                        )
                ),
                "stream", false
        );

        OllamaChatResponse response = restClient.post()
                .uri("/api/chat")
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(OllamaChatResponse.class);

        return response.message().content();
    }

}

