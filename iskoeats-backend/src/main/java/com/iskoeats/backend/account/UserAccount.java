package com.iskoeats.backend.account;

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
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

@Entity
@Table(
        name = "user_accounts",
        uniqueConstraints = {
            @UniqueConstraint(name = "uk_user_accounts_email", columnNames = "email"),
            @UniqueConstraint(
                    name = "uk_user_accounts_student_number",
                    columnNames = "student_number")
        })
public class UserAccount {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 190)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_role", nullable = false, length = 20)
    private AccountRole role;

    @Column(name = "student_number", length = 50)
    private String studentNumber;

    @Column(name = "stall_name", length = 120)
    private String stallName;

    @Column(name = "account_status", nullable = false, length = 20)
    private String status;

    @Column(name = "verification_status", length = 20)
    private String verification;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserAccount() {}

    public UserAccount(
            String name,
            String email,
            String passwordHash,
            AccountRole role,
            String studentNumber,
            String stallName,
            String status,
            String verification) {
        this.name = name;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.studentNumber = studentNumber;
        this.stallName = stallName;
        this.status = status;
        this.verification = verification;
    }

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public AccountRole getRole() {
        return role;
    }

    public String getStudentNumber() {
        return studentNumber;
    }

    public String getStallName() {
        return stallName;
    }

    public String getStatus() {
        return status;
    }

    public String getVerification() {
        return verification;
    }

    public void updateCustomer(
            String name, String email, String studentNumber, String status, String passwordHash) {
        this.name = name;
        this.email = email;
        this.studentNumber = studentNumber;
        this.status = status;
        if (passwordHash != null) {
            this.passwordHash = passwordHash;
        }
    }

    public void updateVendor(
            String name,
            String email,
            String stallName,
            String status,
            String verification,
            String passwordHash) {
        this.name = name;
        this.email = email;
        this.stallName = stallName;
        this.status = status;
        this.verification = verification;
        if (passwordHash != null) {
            this.passwordHash = passwordHash;
        }
    }

    public void updateStallName(String stallName) {
        this.stallName = stallName;
    }
}
