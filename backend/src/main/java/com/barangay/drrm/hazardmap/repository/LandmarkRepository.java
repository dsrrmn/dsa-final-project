package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.hazardmap.model.Landmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LandmarkRepository extends JpaRepository<Landmark, Long> {

    List<Landmark> findAllByOrderByNameAscIdAsc();
}