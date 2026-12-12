package com.barangay.drrm.model;

import com.barangay.drrm.security.AesGcmAttributeConverter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "relief_requests")
public class ReliefRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String referenceNumber;

    // Full display name, e.g. "Juan D. Dela Cruz" (built from the three parts below).
    @Column(nullable = false)
    private String representativeName;

    // Name parts from the request form. Null on rows made before the form split the name.
    private String firstName;

    private String middleName;

    private String middleInitial;

    private String lastName;

    // Optional in the form; stored as "" when left blank. Encrypted at rest with AES-256-GCM.
    @Convert(converter = AesGcmAttributeConverter.class)
    @Column(nullable = false, length = 512)
    private String contactNumber;

    // Optional household address (auto-filled from user_profiles when signed in); encrypted at rest.
    @Convert(converter = AesGcmAttributeConverter.class)
    @Column(name = "address", columnDefinition = "TEXT")
    private String address;

    // Representative's birthday, computed age, and household size from the request form.
    // Nullable so rows created before these columns existed still load.
    private LocalDate birthday;

    private Integer age;

    private Integer householdSize;

    // Household vulnerabilities
    @Column(nullable = false)
    private boolean pwd = false;

    @Column(nullable = false)
    private boolean seniorCitizen = false;

    @Column(nullable = false)
    private boolean singleParent = false;

    @Column(nullable = false)
    private boolean pregnantOrLactating = false;

    @Column(name = "has_children", nullable = false, columnDefinition = "boolean not null default false")
    private boolean children = false;

    // New: stored file names of the uploaded IDs (see IdUploadStorage).
    // Valid ID is always required; each vulnerability ID is required when that box is ticked.
    private String validIdFile;

    private String pwdIdFile;

    private String seniorCitizenIdFile;

    private String singleParentIdFile;

    private String pregnancyRecordFile;

    // SHA-256 fingerprints of the uploaded files, used to stop the same ID being used twice.
    @Column(length = 64)
    private String validIdHash;

    @Column(length = 64)
    private String pwdIdHash;

    @Column(length = 64)
    private String seniorCitizenIdHash;

    @Column(length = 64)
    private String singleParentIdHash;

    @Column(length = 64)
    private String pregnancyRecordHash;

    // Pickup schedule and site shown in the public queue. An admin can change them later.
    // Null means "To be announced".
    private LocalDate scheduleDate;

    private LocalTime scheduleTime;

    private String site;

    @Column(nullable = false)
    private String priorityLevel;

    @Column(nullable = false)
    private Integer queueNumber;

    @Column(nullable = false)
    private String claimStatus = "UNCLAIMED";

    // When the household's relief goods were handed out. Null for unclaimed rows and for claims made before this was recorded.
    private java.time.OffsetDateTime claimedAt;

    // Batch the household registered in (the first part of the reference number, e.g. 02-...).
    // Null on rows made before batches existed; those count as batch 1.
    private Integer batchNumber;

    // True once a claimed record is cleared from the admin list (when the admin closes the batch).
    // Kept in the database for records; null counts as false.
    private Boolean archived;

    @Column(nullable = false)
    private OffsetDateTime submittedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "distribution_id", nullable = false)
    private ReliefDistribution distribution;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserProfile user;

    public ReliefRequest() {
    }

    @PrePersist
    protected void onCreate() {
        if (submittedAt == null) {
            submittedAt = OffsetDateTime.now();
        }

        if (claimStatus == null) {
            claimStatus = "UNCLAIMED";
        }
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    /** The resident's account reference number. Null on rows from the old request form. */
    @Column(name = "account_reference", length = 16)
    private String accountReference;

    public String getAccountReference() {
        return accountReference;
    }

    public void setAccountReference(String accountReference) {
        this.accountReference = accountReference;
    }

    /** The number residents and staff see and search by. */
    public String getDisplayReference() {
        return accountReference != null ? accountReference : referenceNumber;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public void setReferenceNumber(String referenceNumber) {
        this.referenceNumber = referenceNumber;
    }

    public String getRepresentativeName() {
        return representativeName;
    }

    public void setRepresentativeName(String representativeName) {
        this.representativeName = representativeName;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getMiddleName() {
        return middleName;
    }

    public void setMiddleName(String middleName) {
        this.middleName = middleName;
    }

    public String getMiddleInitial() {
        return middleInitial;
    }

    public void setMiddleInitial(String middleInitial) {
        this.middleInitial = middleInitial;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getContactNumber() {
        return contactNumber;
    }

    public void setContactNumber(String contactNumber) {
        this.contactNumber = contactNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public boolean isChildren() {
        return children;
    }

    public void setChildren(boolean children) {
        this.children = children;
    }

    public UserProfile getUser() {
        return user;
    }

    public void setUser(UserProfile user) {
        this.user = user;
    }

    public LocalDate getBirthday() {
        return birthday;
    }

    public void setBirthday(LocalDate birthday) {
        this.birthday = birthday;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public Integer getHouseholdSize() {
        return householdSize;
    }

    public void setHouseholdSize(Integer householdSize) {
        this.householdSize = householdSize;
    }

    public boolean isPwd() {
        return pwd;
    }

    public void setPwd(boolean pwd) {
        this.pwd = pwd;
    }

    public boolean isSeniorCitizen() {
        return seniorCitizen;
    }

    public void setSeniorCitizen(boolean seniorCitizen) {
        this.seniorCitizen = seniorCitizen;
    }

    public boolean isSingleParent() {
        return singleParent;
    }

    public void setSingleParent(boolean singleParent) {
        this.singleParent = singleParent;
    }

    public boolean isPregnantOrLactating() {
        return pregnantOrLactating;
    }

    public void setPregnantOrLactating(boolean pregnantOrLactating) {
        this.pregnantOrLactating = pregnantOrLactating;
    }

    public String getValidIdFile() {
        return validIdFile;
    }

    public void setValidIdFile(String validIdFile) {
        this.validIdFile = validIdFile;
    }

    public String getPwdIdFile() {
        return pwdIdFile;
    }

    public void setPwdIdFile(String pwdIdFile) {
        this.pwdIdFile = pwdIdFile;
    }

    public String getSeniorCitizenIdFile() {
        return seniorCitizenIdFile;
    }

    public void setSeniorCitizenIdFile(String seniorCitizenIdFile) {
        this.seniorCitizenIdFile = seniorCitizenIdFile;
    }

    public String getSingleParentIdFile() {
        return singleParentIdFile;
    }

    public void setSingleParentIdFile(String singleParentIdFile) {
        this.singleParentIdFile = singleParentIdFile;
    }

    public String getPregnancyRecordFile() {
        return pregnancyRecordFile;
    }

    public void setPregnancyRecordFile(String pregnancyRecordFile) {
        this.pregnancyRecordFile = pregnancyRecordFile;
    }

    public LocalDate getScheduleDate() {
        return scheduleDate;
    }

    public void setScheduleDate(LocalDate scheduleDate) {
        this.scheduleDate = scheduleDate;
    }

    public LocalTime getScheduleTime() {
        return scheduleTime;
    }

    public void setScheduleTime(LocalTime scheduleTime) {
        this.scheduleTime = scheduleTime;
    }

    public String getSite() {
        return site;
    }

    public void setSite(String site) {
        this.site = site;
    }

    public String getValidIdHash() {
        return validIdHash;
    }

    public void setValidIdHash(String validIdHash) {
        this.validIdHash = validIdHash;
    }

    public String getPwdIdHash() {
        return pwdIdHash;
    }

    public void setPwdIdHash(String pwdIdHash) {
        this.pwdIdHash = pwdIdHash;
    }

    public String getSeniorCitizenIdHash() {
        return seniorCitizenIdHash;
    }

    public void setSeniorCitizenIdHash(String seniorCitizenIdHash) {
        this.seniorCitizenIdHash = seniorCitizenIdHash;
    }

    public String getSingleParentIdHash() {
        return singleParentIdHash;
    }

    public void setSingleParentIdHash(String singleParentIdHash) {
        this.singleParentIdHash = singleParentIdHash;
    }

    public String getPregnancyRecordHash() {
        return pregnancyRecordHash;
    }

    public void setPregnancyRecordHash(String pregnancyRecordHash) {
        this.pregnancyRecordHash = pregnancyRecordHash;
    }

    /** Stored file names of every uploaded ID, in the same order as fileHashes(). */
    public List<String> storedFiles() {
        List<String> files = new ArrayList<>();
        files.add(validIdFile);
        files.add(pwdIdFile);
        files.add(seniorCitizenIdFile);
        files.add(singleParentIdFile);
        files.add(pregnancyRecordFile);
        return files;
    }

    /** Fingerprints of every uploaded ID (null where none was uploaded or not computed yet). */
    public List<String> fileHashes() {
        List<String> hashes = new ArrayList<>();
        hashes.add(validIdHash);
        hashes.add(pwdIdHash);
        hashes.add(seniorCitizenIdHash);
        hashes.add(singleParentIdHash);
        hashes.add(pregnancyRecordHash);
        return hashes;
    }

    public String getPriorityLevel() {
        return priorityLevel;
    }

    public void setPriorityLevel(String priorityLevel) {
        this.priorityLevel = priorityLevel;
    }

    public Integer getQueueNumber() {
        return queueNumber;
    }

    public void setQueueNumber(Integer queueNumber) {
        this.queueNumber = queueNumber;
    }

    public java.time.OffsetDateTime getClaimedAt() {
        return claimedAt;
    }

    public void setClaimedAt(java.time.OffsetDateTime claimedAt) {
        this.claimedAt = claimedAt;
    }

    public String getClaimStatus() {
        return claimStatus;
    }

    public void setClaimStatus(String claimStatus) {
        this.claimStatus = claimStatus;
    }

    public Integer getBatchNumber() {
        return batchNumber;
    }

    public void setBatchNumber(Integer batchNumber) {
        this.batchNumber = batchNumber;
    }

    /** Batch number, treating old rows without one as batch 1. */
    public int batchOrFirst() {
        return batchNumber == null ? 1 : batchNumber;
    }

    public boolean isArchived() {
        return Boolean.TRUE.equals(archived);
    }

    public void setArchived(boolean archived) {
        this.archived = archived;
    }

    public OffsetDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(OffsetDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public ReliefDistribution getDistribution() {
        return distribution;
    }

    public void setDistribution(ReliefDistribution distribution) {
        this.distribution = distribution;
    }
}
