package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.service.AiService;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import com.digitaltwin_test2.dto.ChatRequest;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import java.util.Map;

// bean / handles http / returns endpoint http bodies
@RestController
public class AiController {

    // service object
    private final AiService aiService;

    // constructor
    public AiController(AiService aiService) {
        this.aiService = aiService;
    }

    @GetMapping(value = "/models", produces = "application/json")
    public String getModels() {
        return aiService.getModels();
    }

    @PostMapping(
            value    = "/chat",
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
