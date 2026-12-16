package com.digitaltwin_test2.dto;

public record ChatRequest(
        String model,
        String message,
        String server
) {
}
