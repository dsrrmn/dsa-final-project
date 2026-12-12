package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Stops the same household registering twice. A new request is compared with every request that is
 * in the current batch or still waiting in the queue from an earlier batch, and is refused when:
 *   - the first name, middle initial AND last name all match (ignoring capitals, spaces and punctuation).
 *     Same first name + middle initial with a different last name (or the reverse) is NOT a duplicate. Or
 *   - the contact number matches, or
 *   - any uploaded ID file is byte-for-byte the same as one already used (SHA-256 fingerprint).
 * Messages never reveal the other household's reference number or details.
 */
@Service
public class DuplicateRegistrationService {

    private final ReliefRequestRepository requestRepository;
    private final IdUploadStorage storage;

    public DuplicateRegistrationService(ReliefRequestRepository requestRepository, IdUploadStorage storage) {
        this.requestRepository = requestRepository;
        this.storage = storage;
    }

    /** "Juan  dela Cruz." -> "juan dela cruz" */
    static String nameKey(String name) {
        if (name == null) return "";
        return name.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L} ]", " ").replaceAll("\\s+", " ").trim();
    }

    /**
     * Key for the whole name: "juan|d|dela cruz". Old rows without separate parts use their full name,
     * which matches a new "First M. Last" only when the full names are written the same way.
     */
    static String fullNameKey(String first, String middleInitial, String last) {
        return nameKey(first) + "|" + nameKey(middleInitial) + "|" + nameKey(last);
    }

    static String fullNameKey(ReliefRequest request) {
        if (request.getFirstName() != null || request.getLastName() != null) {
            return fullNameKey(request.getFirstName(), request.getMiddleInitial(), request.getLastName());
        }
        return "full:" + nameKey(request.getRepresentativeName());
    }

    /** "+63 917-123-4567" / "0917 123 4567" -> "09171234567"; "" when none. */
    static String contactKey(String contact) {
        if (contact == null) return "";
        String digits = contact.replaceAll("\\D", "");
        if (digits.startsWith("63") && digits.length() == 12) digits = "0" + digits.substring(2);
        return digits;
    }

    /**
     * Field errors for a new registration (empty map = not a duplicate).
     * uploadHashes: form field name (validId, pwdId, ...) -> fingerprint of the file uploaded there.
     */
    public Map<String, String> check(String firstName, String middleInitial, String lastName, String displayName,
                                     String contactNumber, Map<String, String> uploadHashes, int currentBatch) {
        String name = fullNameKey(firstName, middleInitial, lastName);
        String nameAsFull = "full:" + nameKey(displayName);
        String contact = contactKey(contactNumber);

        Set<String> usedHashes = new HashSet<>();
        boolean sameName = false;
        boolean sameContact = false;
        List<ReliefRequest> backfilled = new ArrayList<>();

        for (ReliefRequest other : requestRepository.findAll()) {
            boolean inScope = !other.isArchived()
                    && (other.batchOrFirst() == currentBatch || QueueOrderService.isWaiting(other));
            if (!inScope) continue;

            String otherName = fullNameKey(other);
            if (otherName.equals(name) || otherName.equals(nameAsFull)) {
                sameName = true;
            }
            if (!contact.isEmpty() && contact.equals(contactKey(other.getContactNumber()))) {
                sameContact = true;
            }
            if (backfillHashes(other)) {
                backfilled.add(other);
            }
            for (String hash : other.fileHashes()) {
                if (hash != null) usedHashes.add(hash);
            }
        }
        // Requests made before fingerprints existed get theirs saved now, so the next check is quicker.
        if (!backfilled.isEmpty()) {
            requestRepository.saveAll(backfilled);
        }

        Map<String, String> errors = new LinkedHashMap<>();
        if (sameName) {
            String message = "Someone with this exact name is already registered. Only one request per household is allowed.";
            errors.put("name", message); // shown under the whole name row
        }
        if (sameContact) {
            errors.put("contactNumber", "This contact number is already used by another registration.");
        }
        uploadHashes.forEach((field, hash) -> {
            if (hash != null && usedHashes.contains(hash)) {
                errors.put(field, "This ID file was already used in another registration.");
            }
        });
        return errors;
    }

    /** Fills in missing fingerprints from the stored files. Returns true if anything changed. */
    private boolean backfillHashes(ReliefRequest request) {
        boolean changed = false;
        List<String> files = request.storedFiles();
        List<String> hashes = request.fileHashes();
        for (int i = 0; i < files.size(); i++) {
            if (hashes.get(i) != null || files.get(i) == null) continue;
            String hash = storage.sha256(files.get(i));
            if (hash == null) continue;
            switch (i) {
                case 0 -> request.setValidIdHash(hash);
                case 1 -> request.setPwdIdHash(hash);
                case 2 -> request.setSeniorCitizenIdHash(hash);
                case 3 -> request.setSingleParentIdHash(hash);
                default -> request.setPregnancyRecordHash(hash);
            }
            changed = true;
        }
        return changed;
    }
}
