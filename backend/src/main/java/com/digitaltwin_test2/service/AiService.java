
package com.digitaltwin_test2.service;

import com.digitaltwin_test2.DTO.OllamaChatResponse;
import com.digitaltwin_test2.DTO.OllamaModelsResponse;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.ollama.api.OllamaChatOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.server.ResponseStatusException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;
import java.util.List;
import java.util.ArrayList;

@Service
public class AiService {

    private static final Logger logger =
            LoggerFactory.getLogger(AiService.class);

    private final OllamaServer localServer;
    private final OllamaServer remoteServer;

    // Groups the HTTP clients belonging to one server
    private record OllamaServer(
            RestClient discoveryClient,
            RestClient chatClient
    ) {}

    // Represents a selectable model in our frontend
    public record ModelOption(
            String name,
            String server
    ) {}

    private final ChatClient chatClient;

    // Constructor
    public AiService(
            @Value("${ollama.base-url}") String localUrl,
            @Value("${ollama.remote-url:}") String remoteUrl,
            ChatClient.Builder chatClientBuilder
    ) {
        this.chatClient = chatClientBuilder.build();

        localServer = createServer(localUrl);

        if (remoteUrl.isBlank()) {
            remoteServer = null;
        } else {
            remoteServer = createServer(remoteUrl);
        }
    }


    // ==========================================
    // CREATE HTTP CLIENTS
    // ==========================================

    private RestClient createClient(
            String baseUrl,
            int readTimeout
    ) {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(2000);
        factory.setReadTimeout(readTimeout);

        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    private OllamaServer createServer(String baseUrl) {

        return new OllamaServer(
                createClient(baseUrl, 3000),
                createClient(baseUrl, 600000)
        );
    }


    // ==========================================
    // RETRIEVE AVAILABLE MODELS
    // ==========================================

    public Map<String, List<ModelOption>> getModels() {

        List<ModelOption> models = new ArrayList<>();

        models.addAll(fetchModels(localServer, "local"));
        models.addAll(fetchModels(remoteServer, "remote"));

        return Map.of("models", models);
    }

    private List<ModelOption> fetchModels(
            OllamaServer server,
            String serverName
    ) {

        List<ModelOption> models = new ArrayList<>();

        // Skip servers that have not been configured
        if (server == null) {
            return models;
        }

        try {

            OllamaModelsResponse response =
                    server.discoveryClient()
                            .get()
                            .uri("/api/tags")
                            .retrieve()
                            .body(OllamaModelsResponse.class);

            if (response != null &&
                    response.models() != null) {

                for (OllamaModelsResponse.Model model
                        : response.models()) {

                    models.add(new ModelOption(
                            model.name(),
                            serverName
                    ));
                }
            }

        } catch (RestClientException exception) {

            // An unavailable server must not break discovery
            logger.warn(
                    "Unable to retrieve {} Ollama models: {}",
                    serverName,
                    exception.getMessage()
            );
        }

        return models;
    }


    // ==========================================
    // SELECT THE CORRECT SERVER
    // ==========================================

    private OllamaServer selectServer(String server) {

        if (server == null || server.equals("local")) {
            return localServer;
        }

        if (server.equals("remote")) {

            if (remoteServer == null) {
                throw new ResponseStatusException(
                        HttpStatus.SERVICE_UNAVAILABLE,
                        "Remote Ollama is not configured"
                );
            }

            return remoteServer;
        }

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid Ollama server"
        );
    }


    // ==========================================
    // SEND AI CHAT MESSAGE
    // ==========================================

    public String chat(
            String model,
            String message,
            String server
    ) {

        return chatClient.prompt()
                .user(message)
                .call()
                .content();

//        if (model == null || model.isBlank() ||
//                message == null || message.isBlank()) {
//
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_REQUEST,
//                    "Model and message are required"
//            );
//        }
//
//        OllamaServer selectedServer = selectServer(server);
//
//        Map<String, Object> requestBody = Map.of(
//                "model", model,
//                "messages", List.of(
//                        Map.of(
//                                "role", "user",
//                                "content", message
//                        )
//                ),
//                "stream", false
//        );
//
//        try {
//
//            OllamaChatResponse response =
//                    selectedServer.chatClient()
//                            .post()
//                            .uri("/api/chat")
//                            .contentType(MediaType.APPLICATION_JSON)
//                            .body(requestBody)
//                            .retrieve()
//                            .body(OllamaChatResponse.class);
//
//            if (response == null ||
//                    response.message() == null ||
//                    response.message().content() == null) {
//
//                throw new ResponseStatusException(
//                        HttpStatus.BAD_GATEWAY,
//                        "Ollama returned an invalid response"
//                );
//            }
//
//            return response.message().content();
//
//        } catch (ResourceAccessException exception) {
//
//            throw new ResponseStatusException(
//                    HttpStatus.SERVICE_UNAVAILABLE,
//                    "Selected Ollama server is unreachable",
//                    exception
//            );
//
//        } catch (RestClientException exception) {
//
//            throw new ResponseStatusException(
//                    HttpStatus.BAD_GATEWAY,
//                    "Ollama request failed",
//                    exception
//            );
//        }
    }
}
