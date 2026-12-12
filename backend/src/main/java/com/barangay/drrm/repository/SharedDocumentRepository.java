package com.barangay.drrm.repository;

import com.barangay.drrm.model.SharedDocument;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SharedDocumentRepository extends JpaRepository<SharedDocument, String> {
}
