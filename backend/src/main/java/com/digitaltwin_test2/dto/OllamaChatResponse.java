package com.digitaltwin_test2.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// used to ignore certain received information
@JsonIgnoreProperties(ignoreUnknown = true)
public record OllamaChatResponse(Message message) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    // get only the send message back
    public record Message(String content) {
    }
}
