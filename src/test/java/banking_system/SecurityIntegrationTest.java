
package banking_system;

import banking_system.dto.RegisterRequest;
import banking_system.repository.AccountRepository;
import banking_system.repository.UserRepository;
import banking_system.security.JwtService;
import banking_system.service.AuthService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;

import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.springframework.beans.factory.annotation.Value;
import java.util.Base64;
import java.util.Date;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class SecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Long accountA;
    private Long accountB;

    private String tokenA;
    private String tokenB;
    private String adminToken;

    @Value("${banking.jwt.secret}")
        private String jwtSecret;

    @BeforeEach
    void setup() {

        assertEquals(
                "banking_system_test",
                jdbcTemplate.queryForObject(
                        "SELECT DATABASE()", String.class
                )
        );

        String id = UUID.randomUUID()
                .toString().replace("-", "");

        String usernameA = "a_" + id;
        String usernameB = "b_" + id;
        String adminUsername = "admin_" + id;

        authService.register(new RegisterRequest(
                "Security Customer A",
                usernameA + "@example.com",
                usernameA,
                "SecurityTest@123"
        ));

        authService.register(new RegisterRequest(
                "Security Customer B",
                usernameB + "@example.com",
                usernameB,
                "SecurityTest@123"
        ));

        Long customerA = userRepository
                .findByUsername(usernameA)
                .orElseThrow()
                .customerId();

        Long customerB = userRepository
                .findByUsername(usernameB)
                .orElseThrow()
                .customerId();

        accountA = accountRepository.createAccount(
                "A" + id.substring(0, 12),
                customerA
        );

        accountB = accountRepository.createAccount(
                "B" + id.substring(0, 12),
                customerB
        );

        userRepository.createAdminUser(
                adminUsername,
                passwordEncoder.encode("AdminTest@12345")
        );

        tokenA = jwtService.generateToken(usernameA);
        tokenB = jwtService.generateToken(usernameB);
        adminToken = jwtService.generateToken(adminUsername);
    }

    @Test
    void unauthenticatedRequestReturns401() throws Exception {

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountA)
        ).andExpect(status().isUnauthorized());
    }

    @Test
    void invalidTokenReturns401() throws Exception {

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountA)
                        .header(
                                "Authorization",
                                "Bearer invalid-token"
                        )
        ).andExpect(status().isUnauthorized());
    }

    @Test
    void customerCanViewOwnBalance() throws Exception {

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountA)
                        .header("Authorization", "Bearer " + tokenA)
        ).andExpect(status().isOk());
    }

    @Test
    void customerCannotViewAnotherAccount() throws Exception {

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountB)
                        .header("Authorization", "Bearer " + tokenA)
        ).andExpect(status().isForbidden());
    }

    @Test
    void adminCanViewAnyAccount() throws Exception {

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountA)
                        .header("Authorization", "Bearer " + adminToken)
        ).andExpect(status().isOk());

        mockMvc.perform(
                get("/api/accounts/{id}/balance", accountB)
                        .header("Authorization", "Bearer " + adminToken)
        ).andExpect(status().isOk());
    }

    @Test
    void customerCannotAccessReports() throws Exception {

        mockMvc.perform(
                get("/api/reports/overview")
                        .header("Authorization", "Bearer " + tokenA)
        ).andExpect(status().isForbidden());
    }

    @Test
    void adminCanAccessReports() throws Exception {

        mockMvc.perform(
                get("/api/reports/overview")
                        .header("Authorization", "Bearer " + adminToken)
        ).andExpect(status().isOk());
    }

    @Test
    void customerCannotWithdrawFromAnotherAccount()
            throws Exception {

        String body = """
                {
                    "accountId": %d,
                    "amount": 100,
                    "transactionUuid": "%s"
                }
                """.formatted(accountA, UUID.randomUUID());

        mockMvc.perform(
                post("/api/transactions/withdraw")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
        ).andExpect(status().isForbidden());

        assertZeroBalance(accountA);
    }

    @Test
    void customerCannotDepositIntoAnotherAccount()
            throws Exception {

        String body = """
                {
                    "accountId": %d,
                    "amount": 100,
                    "transactionUuid": "%s"
                }
                """.formatted(accountA, UUID.randomUUID());

        mockMvc.perform(
                post("/api/transactions/deposit")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
        ).andExpect(status().isForbidden());

        assertZeroBalance(accountA);
    }

    @Test
    void customerCannotTransferFromAnotherAccount()
            throws Exception {

        String body = """
                {
                    "senderAccountId": %d,
                    "receiverAccountId": %d,
                    "amount": 100,
                    "transactionUuid": "%s"
                }
                """.formatted(
                        accountA,
                        accountB,
                        UUID.randomUUID()
                );

        mockMvc.perform(
                post("/api/transactions/transfer")
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
        ).andExpect(status().isForbidden());

        assertZeroBalance(accountA);
        assertZeroBalance(accountB);
    }

    @Test
    void customerCannotViewAnotherAccountHistory()
            throws Exception {

        mockMvc.perform(
                get("/api/transactions/account/{id}", accountB)
                        .header("Authorization", "Bearer " + tokenA)
        ).andExpect(status().isForbidden());
    }

    @Test
    void customerCannotChangeAccountStatus()
            throws Exception {

        mockMvc.perform(
                patch("/api/accounts/{id}/status", accountA)
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INACTIVE"
                                }
                                """)
        ).andExpect(status().isForbidden());

        String status = jdbcTemplate.queryForObject(
                "SELECT status FROM accounts WHERE account_id = ?",
                String.class,
                accountA
        );

        assertEquals("ACTIVE", status);
    }

    @Test
    void adminCanChangeAccountStatus() throws Exception {

        mockMvc.perform(
                patch("/api/accounts/{id}/status", accountA)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                    "status": "INACTIVE"
                                }
                                """)
        ).andExpect(status().isOk());

        String status = jdbcTemplate.queryForObject(
                "SELECT status FROM accounts WHERE account_id = ?",
                String.class,
                accountA
        );

        assertEquals("INACTIVE", status);
    }
    @Test
void expiredTokenReturns401() throws Exception {

    long now = System.currentTimeMillis();

    String expiredToken = Jwts.builder()
            .subject(jwtService.extractUsername(tokenA))
            .issuer("banking-system")
            .issuedAt(new Date(now - 120000))
            .expiration(new Date(now - 60000))
            .signWith(
                    Keys.hmacShaKeyFor(
                            Base64.getDecoder().decode(jwtSecret)
                    ),
                    Jwts.SIG.HS256
            )
            .compact();

    mockMvc.perform(
            get("/api/accounts/{id}/balance", accountA)
                    .header(
                            "Authorization",
                            "Bearer " + expiredToken
                    )
    ).andExpect(status().isUnauthorized());
}
@Test
void tamperedTokenReturns401() throws Exception {

    String[] parts = tokenA.split("\\.");

    char original = parts[2].charAt(0);

    char replacement = original == 'A' ? 'B' : 'A';

    parts[2] = replacement + parts[2].substring(1);

    String tamperedToken = String.join(".", parts);

    mockMvc.perform(
            get("/api/accounts/{id}/balance", accountA)
                    .header(
                            "Authorization",
                            "Bearer " + tamperedToken
                    )
    ).andExpect(status().isUnauthorized());
}
@Test
void disabledUserTokenReturns401() throws Exception {

    String username =
            jwtService.extractUsername(tokenA);

    jdbcTemplate.update(
            "UPDATE users SET enabled = false WHERE username = ?",
            username
    );

    mockMvc.perform(
            get("/api/accounts/{id}/balance", accountA)
                    .header(
                            "Authorization",
                            "Bearer " + tokenA
                    )
    ).andExpect(status().isUnauthorized());
}
@Test
void unauthorizedTransferCannotMoveAvailableFunds()
        throws Exception {

    String fundingUuid = UUID.randomUUID().toString();

    String depositBody = """
            {
                "accountId": %d,
                "amount": 1000.00,
                "transactionUuid": "%s"
            }
            """.formatted(accountA, fundingUuid);

    mockMvc.perform(
            post("/api/transactions/deposit")
                    .header("Authorization", "Bearer " + tokenA)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(depositBody)
    ).andExpect(status().isOk());

    String unauthorizedUuid =
            UUID.randomUUID().toString();

    String transferBody = """
            {
                "senderAccountId": %d,
                "receiverAccountId": %d,
                "amount": 500.00,
                "transactionUuid": "%s"
            }
            """.formatted(
                    accountA,
                    accountB,
                    unauthorizedUuid
            );

    mockMvc.perform(
            post("/api/transactions/transfer")
                    .header("Authorization", "Bearer " + tokenB)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(transferBody)
    ).andExpect(status().isForbidden());

    java.math.BigDecimal senderBalance =
            accountRepository.getBalance(accountA);

    assertEquals(
            0,
            new java.math.BigDecimal("1000.00")
                    .compareTo(senderBalance)
    );

    assertZeroBalance(accountB);

    Long reservationCount = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*)
            FROM transaction_requests
            WHERE transaction_uuid = ?
            """,
            Long.class,
            unauthorizedUuid
    );

    assertEquals(0L, reservationCount.longValue());

    Long ledgerCount = jdbcTemplate.queryForObject(
            """
            SELECT COUNT(*)
            FROM banking_transactions
            WHERE operation_uuid = ?
            """,
            Long.class,
            unauthorizedUuid
    );

    assertEquals(0L, ledgerCount.longValue());
}
    private void assertZeroBalance(Long accountId) {

        java.math.BigDecimal balance =
                jdbcTemplate.queryForObject(
                        "SELECT balance FROM accounts WHERE account_id = ?",
                        java.math.BigDecimal.class,
                        accountId
                );

        assertNotNull(balance);
        assertEquals(0, balance.signum());
    }
    @Test
void invalidMonetaryAmountsAreRejected() throws Exception {

    String[] invalidAmounts = {
            "0",
            "-100",
            "100.123",
            "0.001",
            "10000000000000.00"
    };

    for (String amount : invalidAmounts) {

        String uuid = UUID.randomUUID().toString();

        String body = """
                {
                    "accountId": %d,
                    "amount": %s,
                    "transactionUuid": "%s"
                }
                """.formatted(accountA, amount, uuid);

        mockMvc.perform(
                post("/api/transactions/deposit")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
        ).andExpect(status().isBadRequest());

        assertZeroBalance(accountA);

        Long count = jdbcTemplate.queryForObject(
                """
                SELECT COUNT(*)
                FROM transaction_requests
                WHERE transaction_uuid = ?
                """,
                Long.class,
                uuid
        );

        assertEquals(0L, count.longValue());
    }
}
@Test
void duplicateAdminAccountNumberReturns409()
        throws Exception {

    String accountNumber = jdbcTemplate.queryForObject(
            "SELECT account_number FROM accounts WHERE account_id = ?",
            String.class,
            accountA
    );

    String email = UUID.randomUUID() + "@example.com";

    String body = """
            {
                "fullName": "Duplicate Account Test",
                "email": "%s",
                "accountNumber": "%s"
            }
            """.formatted(email, accountNumber);

    mockMvc.perform(
            post("/api/accounts")
                    .header("Authorization", "Bearer " + adminToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body)
    ).andExpect(status().isConflict());
}
@Test
void customerCanListOwnAccounts() throws Exception {

    mockMvc.perform(
            get("/api/accounts/me")
                    .header("Authorization", "Bearer " + tokenA)
    )
    .andExpect(status().isOk())
    .andExpect(jsonPath("$.length()").value(1))
    .andExpect(jsonPath("$[0].accountId").value(accountA))
    .andExpect(jsonPath("$[0].customerName")
            .value("Security Customer A"))
    .andExpect(jsonPath("$[0].balance").value(0))
    .andExpect(jsonPath("$[0].status").value("ACTIVE"))
    .andExpect(jsonPath("$[0].accountNumber").isNotEmpty());
}

@Test
void customerAccountListingMaintainsIsolation() throws Exception {

    mockMvc.perform(
            get("/api/accounts/me")
                    .header("Authorization", "Bearer " + tokenA)
    )
    .andExpect(status().isOk())
    .andExpect(jsonPath("$.length()").value(1))
    .andExpect(jsonPath("$[0].accountId").value(accountA))
    .andExpect(jsonPath(
            "$[?(@.accountId == " + accountB + ")]"
    ).isEmpty());

    mockMvc.perform(
            get("/api/accounts/me")
                    .header("Authorization", "Bearer " + tokenB)
    )
    .andExpect(status().isOk())
    .andExpect(jsonPath("$.length()").value(1))
    .andExpect(jsonPath("$[0].accountId").value(accountB))
    .andExpect(jsonPath(
            "$[?(@.accountId == " + accountA + ")]"
    ).isEmpty());
}

@Test
void customerCannotListAllAccounts() throws Exception {

    mockMvc.perform(
            get("/api/accounts")
                    .header("Authorization", "Bearer " + tokenA)
    ).andExpect(status().isForbidden());
}

@Test
void adminCanListAllAccounts() throws Exception {

    mockMvc.perform(
            get("/api/accounts")
                    .header("Authorization", "Bearer " + adminToken)
    )
    .andExpect(status().isOk())
    .andExpect(jsonPath("$").isArray())
    .andExpect(jsonPath(
            "$[?(@.accountId == " + accountA + ")]"
    ).isNotEmpty())
    .andExpect(jsonPath(
            "$[?(@.accountId == " + accountB + ")]"
    ).isNotEmpty());
}

@Test
void adminCannotAccessCustomerOnlyListing() throws Exception {

    mockMvc.perform(
            get("/api/accounts/me")
                    .header("Authorization", "Bearer " + adminToken)
    ).andExpect(status().isForbidden());
}

@Test
void unauthenticatedCustomerListingReturns401()
        throws Exception {

    mockMvc.perform(
            get("/api/accounts/me")
    ).andExpect(status().isUnauthorized());
}

@Test
void unauthenticatedAdminListingReturns401()
        throws Exception {

    mockMvc.perform(
            get("/api/accounts")
    ).andExpect(status().isUnauthorized());
}
}
