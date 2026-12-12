package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.hazardmap.model.BarangayBoundary;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BarangayBoundaryRepository extends JpaRepository<BarangayBoundary, Long> {

    List<BarangayBoundary> findAllByOrderByNameAscIdAsc();
}