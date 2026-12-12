
package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;

import org.springframework.stereotype.Service;

import java.time.Year;
import java.security.SecureRandom;

/** Sets a new relief request's priority from its vulnerabilities, gives it a reference number and saves it. */
@Service
public class ReliefRequestService {

    private final ReliefRequestRepository reliefRequestRepository;
    private final SecureRandom random = new SecureRandom();

    public ReliefRequestService(
            ReliefRequestRepository reliefRequestRepository) {
        this.reliefRequestRepository = reliefRequestRepository;
    }

    // Generate unique reference number
    private String generateReferenceNumber() {
        String referenceNumber;

        do {
            int randomNumber = random.nextInt(100000);

            referenceNumber = String.format(
                    "01-%05d-%04d",
                    randomNumber,
                    Year.now().getValue()
            );

        } while (
                reliefRequestRepository
                        .existsByReferenceNumber(referenceNumber)
        );

        return referenceNumber;
    }

    // Calculate priority and save request
    public ReliefRequest saveRequest(ReliefRequest request) {

        int vulnerabilityCount = 0;

        if (request.isPwd()) vulnerabilityCount++;
        if (request.isSeniorCitizen()) vulnerabilityCount++;
        if (request.isSingleParent()) vulnerabilityCount++;
        if (request.isPregnantOrLactating()) vulnerabilityCount++;
        if (request.isChildren()) vulnerabilityCount++;

        if (vulnerabilityCount == 0) {
            request.setPriorityLevel("LOW");
        } else if (vulnerabilityCount == 1) {
            request.setPriorityLevel("MEDIUM");
        } else {
            request.setPriorityLevel("HIGH");
        }

        if (request.getId() == null
                && request.getReferenceNumber() == null) {
            request.setReferenceNumber(generateReferenceNumber());
        }

        return reliefRequestRepository.save(request);
    }
}
