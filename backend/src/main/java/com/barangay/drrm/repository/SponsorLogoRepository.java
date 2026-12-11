package com.barangay.drrm.repository;

import com.barangay.drrm.model.SponsorLogo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SponsorLogoRepository extends JpaRepository<SponsorLogo, Long> {
}
