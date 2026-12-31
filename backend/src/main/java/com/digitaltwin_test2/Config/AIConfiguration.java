package com.digitaltwin_test2.Config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.ollama.OllamaChatModel;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@Configuration
public class AIConfiguration {

    @Bean
    public OllamaApi getOllamaApi(@Value("${spring.ai.ollama.base-url}") String baseUrl){
        // --- Rest client request settings ---
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setReadTimeout(Duration.ofMinutes(20)); // Give ollama 20 minutes to respond

        // --- Rest client builder used by OllamaApi ---
        RestClient.Builder restClientBuilder = RestClient.builder().requestFactory(requestFactory);

        return OllamaApi.builder()
                .restClientBuilder(restClientBuilder)
                .baseUrl(baseUrl)
                .build();
    }

    @Bean
    public ChatClient getChatClient(OllamaApi ollamaApi){
        OllamaChatModel chatModel = OllamaChatModel.builder()
                .ollamaApi(ollamaApi)
                .build();

        final String systemPrompt = "Jij bent een assistent die moet helpen met het indelen van het Spoordok in Leeuwarden.";

        return ChatClient.builder(chatModel)
                .defaultSystem(systemPrompt)
                .build();
    }



}
