package com.digitaltwin_test2.Mapper;

import com.digitaltwin_test2.DTO.ChatResponseDTO;
import org.springframework.ai.chat.metadata.FinishReasonCategory;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.model.Generation;
import org.springframework.stereotype.Component;

@Component
public class ChatResponseMapper {

    public ChatResponseDTO toDTO(ChatResponse value){
        Generation response = value.getResult();

        String message = response.getOutput().getText();
        FinishReasonCategory finishReason = response.getMetadata().getFinishReasonCategory();


        return new ChatResponseDTO(message, finishReason);
    }
}
