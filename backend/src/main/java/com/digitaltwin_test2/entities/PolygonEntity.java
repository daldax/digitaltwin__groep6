package com.digitaltwin_test2.entities;

import jakarta.persistence.*;
import java.util.List;

// this is the polygon object that gets saved in the database.
// No clue why its says polygons cannot be resolved in the table name, but it works.

@Entity
@Table(name = "polygons")
public class PolygonEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private List<Double> points;

    @Column(nullable = false)
    private double height;

    @Column(nullable = false)
    private String type;

    // getters and setters

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public double getHeight() {
        return height;
    }

    public void setHeight(double height) {
        this.height = height;
    }

    public List<Double> getPoints() {
        return points;
    }

    public void setPoints(List<Double> points) {
        this.points = points;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }
}