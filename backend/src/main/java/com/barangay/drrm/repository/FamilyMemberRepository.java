package com.barangay.drrm.repository;

import com.barangay.drrm.model.FamilyMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface FamilyMemberRepository extends JpaRepository<FamilyMember, UUID> {

    List<FamilyMember> findByUserProfileIdOrderByCreatedAtAsc(UUID userId);

    Optional<FamilyMember> findByIdAndUserProfileId(UUID id, UUID userId);

    boolean existsByFirstNameIgnoreCaseAndLastNameIgnoreCaseAndBirthday(String firstName, String lastName, java.time.LocalDate birthday);
}
