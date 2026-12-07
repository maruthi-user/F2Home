package com.mrnpe.one.f2home.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.DynamicUpdate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@DynamicUpdate
@Table(name = "f2home_users")
public class F2HomeUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "phone_number", nullable = false, unique = true, length = 20)
    private String phoneNumber;

    @Column(length = 40)
    private String username;

    @Column(name = "test_account", nullable = false)
    private boolean testAccount;

    @Column(name = "session_version", nullable = false)
    private long sessionVersion;

    @Column(name = "default_address_id")
    private Long defaultAddressId;

    @Column(name = "email")
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private F2HomeRole role;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private F2HomeUserStatus status;

    @Column(name = "phone_verified", nullable = false)
    private boolean phoneVerified;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "village", length = 120)
    private String village;

    @jakarta.persistence.Embedded
    private RegistrationAddress registrationAddress;

    public RegistrationAddress getRegistrationAddress() { return registrationAddress; }
    public void setRegistrationAddress(RegistrationAddress address) { registrationAddress = address; }

    // ---- Farmer-only: farm pin + delivery reach (null until the farmer
    // sets it; see FarmProfileService). Nothing else reads these for a
    // non-FARMER row. ----
    @Column(name = "farm_lat")
    private Double farmLat;

    @Column(name = "farm_lng")
    private Double farmLng;

    @Column(name = "farm_location_label", length = 255)
    private String farmLocationLabel;

    @Column(name = "delivery_radius_km")
    private Double deliveryRadiusKm;

    /** Comma-separated 3-letter day codes, e.g. "TUE,SAT". */
    @Column(name = "delivery_days", length = 50)
    private String deliveryDays;

    // Self-taken registration photo (bytea, like product media).
    @Column(name = "photo_content_type", length = 100)
    private String photoContentType;

    @Column(name = "photo_bytes")
    private byte[] photoBytes;

    @Column(name = "photo_size_bytes")
    private Long photoSizeBytes;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "last_login_at")
    private LocalDateTime lastLoginAt;

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public boolean isTestAccount() { return testAccount; }
    public void setTestAccount(boolean testAccount) { this.testAccount = testAccount; }
    public long getSessionVersion() { return sessionVersion; }
    public void invalidateSessions() { sessionVersion++; }
    public Long getDefaultAddressId() { return defaultAddressId; }
    public void setDefaultAddressId(Long defaultAddressId) { this.defaultAddressId = defaultAddressId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public F2HomeRole getRole() { return role; }
    public void setRole(F2HomeRole role) { this.role = role; }

    public F2HomeUserStatus getStatus() { return status; }
    public void setStatus(F2HomeUserStatus status) { this.status = status; }

    public boolean isPhoneVerified() { return phoneVerified; }
    public void setPhoneVerified(boolean phoneVerified) { this.phoneVerified = phoneVerified; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getVillage() { return village; }
    public void setVillage(String village) { this.village = village; }

    public Double getFarmLat() { return farmLat; }
    public void setFarmLat(Double farmLat) { this.farmLat = farmLat; }

    public Double getFarmLng() { return farmLng; }
    public void setFarmLng(Double farmLng) { this.farmLng = farmLng; }

    public String getFarmLocationLabel() { return farmLocationLabel; }
    public void setFarmLocationLabel(String farmLocationLabel) { this.farmLocationLabel = farmLocationLabel; }

    public Double getDeliveryRadiusKm() { return deliveryRadiusKm; }
    public void setDeliveryRadiusKm(Double deliveryRadiusKm) { this.deliveryRadiusKm = deliveryRadiusKm; }

    public String getDeliveryDays() { return deliveryDays; }
    public void setDeliveryDays(String deliveryDays) { this.deliveryDays = deliveryDays; }

    public String getPhotoContentType() { return photoContentType; }
    public void setPhotoContentType(String photoContentType) { this.photoContentType = photoContentType; }

    public byte[] getPhotoBytes() { return photoBytes; }
    public void setPhotoBytes(byte[] photoBytes) { this.photoBytes = photoBytes; }

    public Long getPhotoSizeBytes() { return photoSizeBytes; }
    public void setPhotoSizeBytes(Long photoSizeBytes) { this.photoSizeBytes = photoSizeBytes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getLastLoginAt() { return lastLoginAt; }
    public void setLastLoginAt(LocalDateTime lastLoginAt) { this.lastLoginAt = lastLoginAt; }
}