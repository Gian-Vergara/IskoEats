package com.iskoeats.backend.account;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByEmailIgnoreCase(String email);

    List<UserAccount> findAllByRoleOrderByCreatedAtDesc(AccountRole role);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByStudentNumberAndIdNot(String studentNumber, Long id);

    boolean existsByStudentNumber(String studentNumber);
}
