package com.iskoeats.backend.account;

import java.util.List;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AccountService {
    private final UserAccountRepository accounts;
    private final PasswordEncoder passwordEncoder;

    public AccountService(UserAccountRepository accounts, PasswordEncoder passwordEncoder) {
        this.accounts = accounts;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> list(AccountRole role) {
        return accounts.findAllByRoleOrderByCreatedAtDesc(role).stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public UserAccount findByEmail(String email) {
        return accounts.findByEmailIgnoreCase(normalizeEmail(email))
                .orElseThrow(() -> new IllegalStateException("Authenticated account was not found."));
    }

    @Transactional
    public AccountResponse createCustomer(CreateCustomerRequest request) {
        ensureEmailAvailable(request.email(), null);
        if (accounts.existsByStudentNumber(request.studentNumber().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That student number is already in use.");
        }

        UserAccount account =
                new UserAccount(
                        request.name().trim(),
                        normalizeEmail(request.email()),
                        passwordEncoder.encode(request.password()),
                        AccountRole.CUSTOMER,
                        request.studentNumber().trim(),
                        null,
                        "Pending",
                        null);
        return AccountResponse.from(accounts.save(account));
    }

    @Transactional
    public AccountResponse createVendor(CreateVendorRequest request) {
        ensureEmailAvailable(request.email(), null);
        UserAccount account =
                new UserAccount(
                        request.name().trim(),
                        normalizeEmail(request.email()),
                        passwordEncoder.encode(request.password()),
                        AccountRole.VENDOR,
                        null,
                        request.stallName().trim(),
                        request.status(),
                        request.verification());
        return AccountResponse.from(accounts.save(account));
    }

    @Transactional
    public AccountResponse updateCustomer(Long id, UpdateCustomerRequest request) {
        UserAccount account = findAccount(id, AccountRole.CUSTOMER);
        ensureEmailAvailable(request.email(), id);
        String studentNumber = request.studentNumber().trim();
        if (accounts.existsByStudentNumberAndIdNot(studentNumber, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That student number is already in use.");
        }
        account.updateCustomer(
                request.name().trim(),
                normalizeEmail(request.email()),
                studentNumber,
                request.status(),
                encodeOptionalPassword(request.password()));
        return AccountResponse.from(accounts.save(account));
    }

    @Transactional
    public AccountResponse updateVendor(Long id, UpdateVendorRequest request) {
        UserAccount account = findAccount(id, AccountRole.VENDOR);
        ensureEmailAvailable(request.email(), id);
        account.updateVendor(
                request.name().trim(),
                normalizeEmail(request.email()),
                request.stallName().trim(),
                request.status(),
                request.verification(),
                encodeOptionalPassword(request.password()));
        return AccountResponse.from(accounts.save(account));
    }

    @Transactional
    public void delete(Long id, AccountRole role) {
        accounts.delete(findAccount(id, role));
    }

    private UserAccount findAccount(Long id, AccountRole role) {
        UserAccount account =
                accounts.findById(id)
                        .orElseThrow(
                                () ->
                                        new ResponseStatusException(
                                                HttpStatus.NOT_FOUND, "Account was not found."));
        if (account.getRole() != role) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Account was not found.");
        }
        return account;
    }

    private void ensureEmailAvailable(String email, Long exceptId) {
        String normalizedEmail = normalizeEmail(email);
        boolean alreadyUsed =
                exceptId == null
                        ? accounts.findByEmailIgnoreCase(normalizedEmail).isPresent()
                        : accounts.existsByEmailIgnoreCaseAndIdNot(normalizedEmail, exceptId);
        if (alreadyUsed) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "That email is already in use.");
        }
    }

    private String encodeOptionalPassword(String password) {
        return password == null || password.isBlank() ? null : passwordEncoder.encode(password);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
