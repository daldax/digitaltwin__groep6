package com.digitaltwin_test2.DTO;

public record ChatRequest(
        String model,
        String message,
        String server
) {
}
