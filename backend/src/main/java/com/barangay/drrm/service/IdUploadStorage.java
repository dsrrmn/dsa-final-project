package com.barangay.drrm.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

/**
 * Checks and saves uploaded ID files (JPG, PNG or PDF, up to 5 MB).
 * The type is checked from the file's first bytes, not only its name, so a renamed .exe is rejected.
 * Files are saved under {drrm.uploads.dir}/relief-requests/ with a random name.
 */
@Service
public class IdUploadStorage {

    public static final long MAX_BYTES = 5L * 1024 * 1024;

    private final Path folder;

    public IdUploadStorage(@Value("${drrm.uploads.dir:uploads}") String uploadsDir) {
        this.folder = Path.of(uploadsDir, "relief-requests").toAbsolutePath().normalize();
    }

    /** Returns an error message for the file, or null if it is acceptable. */
    public String validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return "Please upload a file.";
        }
        if (file.getSize() > MAX_BYTES) {
            return "File is too large. The limit is 5 MB.";
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (!(name.endsWith(".jpg") || name.endsWith(".jpeg") || name.endsWith(".png") || name.endsWith(".pdf"))) {
            return "Only JPG, PNG or PDF files are accepted.";
        }
        try {
            if (detectExtension(file) == null) {
                return "This file is not a real JPG, PNG or PDF.";
            }
        } catch (IOException e) {
            return "The file could not be read. Please try again.";
        }
        return null;
    }

    /** Saves an already validated file and returns its stored name, e.g. "3f2a...c1.pdf". */
    public String store(MultipartFile file) throws IOException {
        String extension = detectExtension(file);
        if (extension == null) {
            throw new IOException("Unsupported file type");
        }
        Files.createDirectories(folder);
        String storedName = UUID.randomUUID() + "." + extension;
        Path target = folder.resolve(storedName).normalize();
        if (!target.startsWith(folder)) {
            throw new IOException("Invalid file path");
        }
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        }
        return storedName;
    }

    /** SHA-256 fingerprint of an uploaded file (same bytes -> same fingerprint, whatever the file name). */
    public String sha256(MultipartFile file) throws IOException {
        try (InputStream in = file.getInputStream()) {
            return sha256(in);
        }
    }

    /** SHA-256 fingerprint of a stored file, or null if it can't be read. */
    public String sha256(String storedName) {
        Path path = resolve(storedName);
        if (path == null) return null;
        try (InputStream in = Files.newInputStream(path)) {
            return sha256(in);
        } catch (IOException e) {
            return null;
        }
    }

    private static String sha256(InputStream in) throws IOException {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] buffer = new byte[8192];
            int read;
            while ((read = in.read(buffer)) != -1) {
                digest.update(buffer, 0, read);
            }
            return HexFormat.of().formatHex(digest.digest());
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }

    /** Path of a stored file, or null if the name is empty, outside the folder, or the file is gone. */
    public Path resolve(String storedName) {
        if (storedName == null || storedName.isBlank()) return null;
        Path target = folder.resolve(storedName).normalize();
        if (!target.startsWith(folder) || !Files.isRegularFile(target)) return null;
        return target;
    }

    /** Deletes a stored file (used to clean up when saving the request fails). */
    public void deleteQuietly(String storedName) {
        if (storedName == null) return;
        try {
            Path target = folder.resolve(storedName).normalize();
            if (target.startsWith(folder)) {
                Files.deleteIfExists(target);
            }
        } catch (IOException ignored) {
            // Nothing else to do; the file is only orphaned.
        }
    }

    /** "jpg", "png" or "pdf" from the file's first bytes, or null for anything else. */
    private static String detectExtension(MultipartFile file) throws IOException {
        byte[] head = new byte[8];
        int read;
        try (InputStream in = file.getInputStream()) {
            read = in.readNBytes(head, 0, head.length);
        }
        if (read >= 3 && (head[0] & 0xFF) == 0xFF && (head[1] & 0xFF) == 0xD8 && (head[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (read >= 8 && (head[0] & 0xFF) == 0x89 && head[1] == 'P' && head[2] == 'N' && head[3] == 'G'
                && head[4] == 0x0D && head[5] == 0x0A && head[6] == 0x1A && head[7] == 0x0A) {
            return "png";
        }
        if (read >= 5 && head[0] == '%' && head[1] == 'P' && head[2] == 'D' && head[3] == 'F' && head[4] == '-') {
            return "pdf";
        }
        return null;
    }
}
