package com.digitaltwin_test2.Mapper;

import com.digitaltwin_test2.DTO.PolygonDTO;
import com.digitaltwin_test2.entities.PolygonEntity;
import org.springframework.stereotype.*;

@Component
public class PolygonMapper {

    //Used in combo with the DTO. this is for the individual variables
    public PolygonEntity toEntity(PolygonDTO dto) {

        PolygonEntity polygon = new PolygonEntity();

        polygon.setPoints(dto.getPoints());
        polygon.setHeight(dto.getHeight());
        polygon.setType(dto.getType());

        return polygon;
    }
}