
package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.service.AiService;
import com.digitaltwin_test2.DTO.ChatRequest;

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
    public Map<String, List<AiService.ModelOption>> getModels() {
        return Map.of(
                "models", List.of(new AiService.ModelOption("Nah", "ah")) // TODO: this is ofcourse a temperary fix.
                );
//        return aiService.getModels();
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
                request.message(),
                request.server()
        );

        return Map.of("message", answer);
    }
}
