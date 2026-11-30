package com.digitaltwin_test2.DTO;

import java.util.List;

//Used for data transfer from frontend to backend
public class PolygonDTO {

    private List<Double> points;

    private double height;

    public double getHeight() {
        return height;
    }

    public void setHeight(double height) {
        this.height = height;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    private String type;

    public List<Double> getPoints() {
        return points;
    }

    public void setPoints(List<Double> points) {
        this.points = points;
    }
}