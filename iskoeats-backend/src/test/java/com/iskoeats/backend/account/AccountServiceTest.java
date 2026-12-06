package com.iskoeats.backend.account;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

class AccountServiceTest {
    @Test
    void createsCustomerWithNormalizedEmailAndEncodedPassword() {
        UserAccountRepository accounts = mock(UserAccountRepository.class);
        PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();
        AccountService service = new AccountService(accounts, passwordEncoder);
        when(accounts.findByEmailIgnoreCase("student@example.com")).thenReturn(Optional.empty());
        when(accounts.existsByStudentNumber("S-123")).thenReturn(false);
        when(accounts.save(any(UserAccount.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        AccountResponse created =
                service.createCustomer(
                        new CreateCustomerRequest(
                                "Student Name",
                                " Student@Example.com ",
                                "GoodPass1!",
                                " S-123 "));

        var savedAccount = org.mockito.ArgumentCaptor.forClass(UserAccount.class);
        org.mockito.Mockito.verify(accounts).save(savedAccount.capture());
        assertEquals("student@example.com", created.email());
        assertEquals("CUSTOMER", created.role());
        assertEquals("Pending", created.status());
        assertEquals("S-123", created.studentNumber());
        assertNotEquals("GoodPass1!", savedAccount.getValue().getPasswordHash());
        assertTrue(
                passwordEncoder.matches(
                        "GoodPass1!", savedAccount.getValue().getPasswordHash()));
    }
}
