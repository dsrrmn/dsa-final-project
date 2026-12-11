package com.barangay.drrm.repository;

import com.barangay.drrm.model.ResidentRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ResidentRegistrationRepository extends JpaRepository<ResidentRegistration, Long> {

    boolean existsByEmailHash(String emailHash);
}
