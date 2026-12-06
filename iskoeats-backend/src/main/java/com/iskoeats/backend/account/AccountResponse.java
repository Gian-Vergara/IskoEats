package com.iskoeats.backend.account;

public record AccountResponse(
        Long id,
        String name,
        String email,
        String role,
        String studentNumber,
        String stallName,
        String status,
        String verification) {
    public static AccountResponse from(UserAccount account) {
        return new AccountResponse(
                account.getId(),
                account.getName(),
                account.getEmail(),
                account.getRole().name(),
                account.getStudentNumber(),
                account.getStallName(),
                account.getStatus(),
                account.getVerification());
    }
}
