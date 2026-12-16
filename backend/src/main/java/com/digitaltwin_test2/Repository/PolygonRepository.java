package com.digitaltwin_test2.Repository;

import com.digitaltwin_test2.entities.PolygonEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.*;

// the standard JPA repository thing
@Repository
public interface PolygonRepository
        extends JpaRepository<PolygonEntity, Long> {
}