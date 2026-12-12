package com.barangay.drrm.repository;

import com.barangay.drrm.model.Sponsor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SponsorRepository extends JpaRepository<Sponsor, Long> {

    // Loads each sponsor together with its items in one query,
    // so the controller can read sponsor.getItems() without a lazy-loading error.
    @Override
    @EntityGraph(attributePaths = "items")
    List<Sponsor> findAll();
}
