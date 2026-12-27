package com.digitaltwin_test2.DTO;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record OllamaModelsResponse(List<Model> models) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Model(String name) {
    }
}
