
package com.digitaltwin_test2.service;

import com.digitaltwin_test2.Exception.ChatResponseNoResult;
import com.digitaltwin_test2.Exception.ModelNotAvailableException;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.ollama.OllamaChatModel;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.ollama.api.OllamaChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.List;
import java.util.ArrayList;

@Service
public class AiService {

    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    private final OllamaApi ollamaApi;
    private final ChatClient chatClient;

    // Constructor
    // Note for my teammates: ollamaApi & chatClient are Beans created in /Config/AiConfiguration.java and auto-wired in
    public AiService(OllamaApi ollamaApi, ChatClient chatClient) {
        this.ollamaApi = ollamaApi;
        this.chatClient = chatClient;
    }

    // ==========================================
    // RETRIEVE AVAILABLE MODELS
    // ==========================================
    public List<OllamaApi.Model> getAvailableModels() {
        return ollamaApi.listModels()
                .models();
    }

    public Boolean isModelAvailable(String model){
        List<String> modelNames = getAvailableModels().stream()
                .map(OllamaApi.Model::name)
                .toList();

        return modelNames.contains(model);
    }


    // ==========================================
    // SEND AI CHAT MESSAGE
    // ==========================================

    public ChatResponse chat(
            @Value("${spring.ai.ollama.chat.model}") String model,
            String message
    ) throws ModelNotAvailableException, ChatResponseNoResult {
        if(!isModelAvailable(model)){
            throw new ModelNotAvailableException("Given model [" + model + "] is not available from ollama.");
        }

        // TODO bjorn: append saved conversation from db to message so the LLM has context of previous messages in the conversation
        // TODO bjorn: in the frontend you could perhaps add a clear conversation button

        OllamaChatOptions runtimeOptions = OllamaChatOptions.builder()
                .model(model)
                .build();

        Prompt prompt = new Prompt(
                message,
                runtimeOptions
        );

        ChatResponse response = chatClient.prompt(prompt)
                .call()
                .chatResponse();

        // Check if AI responded
        // Note: an empty response is still seen as a response
        if(response.getResult() == null){
            throw new ChatResponseNoResult("There was no response generated.");
        }

        return response;
    }
}
