package com.barangay.drrm.service;

import com.barangay.drrm.repository.IncidentRepository;

import org.junit.jupiter.api.Test;

import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class IncidentEvidencePathTest {

    private final IncidentService service = new IncidentService(mock(IncidentRepository.class), "uploads/incidents");
    private final Path root = Path.of("uploads/incidents").toAbsolutePath().normalize();
    private final Path expected = root.resolve("INC-1").resolve("abc-photo.jpg");

    @Test
    void relativePathResolvesUnderUploadsFolder() {
        assertThat(service.resolveStoredEvidence("INC-1/abc-photo.jpg")).isEqualTo(expected);
    }

    @Test
    void legacyWindowsPathKeepsOnlyFolderAndFile() {
        assertThat(service.resolveStoredEvidence("C:\\Users\\dev\\project\\uploads\\incidents\\INC-1\\abc-photo.jpg"))
                .isEqualTo(expected);
    }

    @Test
    void legacyLinuxPathKeepsOnlyFolderAndFile() {
        assertThat(service.resolveStoredEvidence("/app/uploads/incidents/INC-1/abc-photo.jpg")).isEqualTo(expected);
    }

    @Test
    void traversalStaysOutsideUploadsFolderSoTheCallerRejectsIt() {
        assertThat(service.resolveStoredEvidence("../../etc/passwd").startsWith(root)).isFalse();
    }
}
