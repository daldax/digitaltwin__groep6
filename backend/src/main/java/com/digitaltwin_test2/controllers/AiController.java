
package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.DTO.OllamaModelsResponse;
import com.digitaltwin_test2.service.AiService;
import com.digitaltwin_test2.DTO.ChatRequest;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;
import java.util.List;

@RestController
public class AiController {

    private final AiService aiService;

    // Constructor
    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    // Retrieve models from all configured servers
    @GetMapping(
            value = "/models",
            produces = "application/json"
    )
    public OllamaModelsResponse getAvailableModels() {
        List<OllamaModelsResponse.Model> models =
                aiService.getAvailableModels()
                .stream()
                .map(m -> new OllamaModelsResponse.Model(m.name()))
                .toList();

        return new OllamaModelsResponse(models);
    }

    // Send a message to the selected server
    @PostMapping(
            value = "/chat",
            consumes = "application/json",
            produces = "application/json"
    )
    public Map<String, String> chat(
            @RequestBody ChatRequest request
    ) {

        String answer = aiService.chat(
                request.model(),
                request.message()
        );

        return Map.of("message", answer);
    }
}
