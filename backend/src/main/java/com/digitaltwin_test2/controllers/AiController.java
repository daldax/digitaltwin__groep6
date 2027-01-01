
package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.DTO.ChatResponseDTO;
import com.digitaltwin_test2.DTO.OllamaModelsResponseDTO;
import com.digitaltwin_test2.Exception.ChatResponseNoResult;
import com.digitaltwin_test2.Exception.ModelNotAvailableException;
import com.digitaltwin_test2.Mapper.ChatResponseMapper;
import com.digitaltwin_test2.service.AiService;
import com.digitaltwin_test2.DTO.ChatRequestDTO;
import org.springframework.ai.chat.metadata.FinishReasonCategory;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.List;

@RestController
public class AiController {

    private final AiService aiService;
    private final ChatResponseMapper chatResponseMapper;

    // Constructor
    public AiController(AiService aiService, ChatResponseMapper chatResponseMapper) {
        this.aiService = aiService;
        this.chatResponseMapper = chatResponseMapper;
    }

    // Retrieve models from all configured servers
    @GetMapping(
            value = "/models",
            produces = "application/json"
    )
    public OllamaModelsResponseDTO getAvailableModels() {
        List<OllamaModelsResponseDTO.Model> models =
                aiService.getAvailableModels()
                .stream()
                .map(m -> new OllamaModelsResponseDTO.Model(m.name()))
                .toList();

        return new OllamaModelsResponseDTO(models);
    }

    // Send a message
    @PostMapping(
            value = "/chat",
            consumes = "application/json",
            produces = "application/json"
    )
    public ChatResponseDTO chat(
            @RequestBody ChatRequestDTO request
    ) {
        ChatResponse response = null;

        // Request response from AI
        try {
            response = aiService.chat(
                    request.model(),
                    request.message()
            );
        } catch (ModelNotAvailableException e) {
            throw new ResponseStatusException(HttpStatus.UNPROCESSABLE_CONTENT, "The provided model is not available. Choose another one.");
        } catch (ChatResponseNoResult e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No chat response. AI didn't generate any response.");
        }

        // Convert to DTO
        return chatResponseMapper.toDTO(response);
    }
}
