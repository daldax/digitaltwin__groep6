package com.digitaltwin_test2.controllers;

import com.digitaltwin_test2.DTO.PolygonDTO;
import com.digitaltwin_test2.Mapper.PolygonMapper;
import com.digitaltwin_test2.entities.PolygonEntity;
import com.digitaltwin_test2.Repository.PolygonRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/polygons")
public class PolygonController {

    private final PolygonRepository repository;
    private final PolygonMapper mapper;

    // dependency injection
    public PolygonController(PolygonRepository repository, PolygonMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    // is used to save the polygon
    @PostMapping
    public PolygonEntity savePolygon(@RequestBody PolygonDTO dto) {
        PolygonEntity polygon = mapper.toEntity(dto);

        return repository.save(polygon);
    }

    // all the polygons
    @GetMapping
    public List<PolygonEntity> getPolygons() {
        return repository.findAll();
    }

    //gets one polygon using its ID
    @GetMapping("/{id}")
    public PolygonEntity getPolygonById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Polygon not found"));
    }

    //updates the height of a polygon
    @PutMapping("/{id}/height")
    public PolygonEntity updatePolygonHeight(@PathVariable Long id, @RequestParam double height) {

        //find the polygon
        PolygonEntity polygon = repository.findById(id).orElseThrow(() -> new RuntimeException("Polygon not found"));

        polygon.setHeight(height);

        //save it and return it
        return repository.save(polygon);
    }

    //deletes a polygon using its id
    @DeleteMapping("/{id}")
    public void deletePolygon(@PathVariable Long id) {

        //see if polygon exist
        if (!repository.existsById(id)) {
            throw new RuntimeException("Polygon not found");
        }

        //delete it
        repository.deleteById(id);

        System.out.println("Polygon successfully deleted");
    }
}