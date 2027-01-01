package com.digitaltwin_test2.DTO;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import org.springframework.ai.chat.metadata.FinishReasonCategory;

@JsonIgnoreProperties(ignoreUnknown = true)
public record ChatResponseDTO (String message, FinishReasonCategory finishReason){
}
