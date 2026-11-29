package com.digitaltwin_test2;

import com.digitaltwin_test2.DTO.PolygonDTO;
import com.digitaltwin_test2.Mapper.PolygonMapper;
import com.digitaltwin_test2.Objects.PolygonEntity;
import com.digitaltwin_test2.Repository.PolygonRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/polygons")
public class PolygonController {

    private final PolygonRepository repository;
    private final PolygonMapper mapper;

    public PolygonController(
            PolygonRepository repository,
            PolygonMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @PostMapping
    public PolygonEntity savePolygon(@RequestBody PolygonDTO dto) {

        PolygonEntity polygon = mapper.toEntity(dto);

        return repository.save(polygon);
    }
}