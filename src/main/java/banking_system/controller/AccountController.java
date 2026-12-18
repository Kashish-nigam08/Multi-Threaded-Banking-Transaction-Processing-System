
package banking_system.controller;

import banking_system.dto.AccountRequest;
import banking_system.dto.AccountStatusRequest;
import banking_system.dto.CustomerAccountRequest;

import banking_system.service.BankingService;
import banking_system.service.CustomerAccountService;
import banking_system.security.AccountAuthorizationService;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import banking_system.dto.AccountSummaryResponse;
import java.util.List;
import java.util.Map;
import java.math.BigDecimal;

@RestController
@RequestMapping("/api/accounts")
@Tag(
    name = "02. Account Management",
    description = "Bank account creation, balance enquiry and status management"
)
@SecurityRequirement(name = "bearerAuth")
public class AccountController {

    private final BankingService bankingService;

    private final CustomerAccountService customerAccountService;

    private final AccountAuthorizationService
            accountAuthorizationService;

    public AccountController(
            BankingService bankingService,
            CustomerAccountService customerAccountService,
            AccountAuthorizationService accountAuthorizationService
    ) {
        this.bankingService = bankingService;
        this.customerAccountService = customerAccountService;
        this.accountAuthorizationService =
                accountAuthorizationService;
    }

    // Administrator account creation
    @Operation(
    summary = "Create a bank account",
    description = "Creates a bank account. Requires ADMIN role."
        )
    @PostMapping
    public ResponseEntity<?> createAccount(
            @Valid @RequestBody AccountRequest request
    ) {

        accountAuthorizationService.requireAdmin();

        Long accountId =
                bankingService.createAccount(request);

        return ResponseEntity.ok(Map.of(
                "message", "Account created successfully",
                "accountId", accountId
        ));
    }

    // Customer account creation
    @ApiResponses({
    @ApiResponse(responseCode = "201", description = "Account created successfully"),
    @ApiResponse(responseCode = "400", description = "Invalid account details"),
    @ApiResponse(responseCode = "401", description = "Authentication required"),
    @ApiResponse(responseCode = "403", description = "Customer role required"),
    @ApiResponse(responseCode = "409", description = "Account number already exists")
})
    @Operation(
    summary = "Create own bank account",
    description = "Creates an account for the authenticated customer."
        )
    @PostMapping("/me")
    public ResponseEntity<?> createCustomerAccount(
            @Valid @RequestBody CustomerAccountRequest request
    ) {

        Long accountId =
                customerAccountService.createAccount(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "Account created successfully",
                        "accountId", accountId
                ));
    }

    // Account balance with ownership validation
    @Operation(
    summary = "Get account balance",
    description = "Customers can view their own balance. Administrators can view any account."
)
    @GetMapping("/{accountId}/balance")
    public ResponseEntity<?> getBalance(
            @PathVariable Long accountId
    ) {

        accountAuthorizationService
                .requireAccountAccess(accountId);

        BigDecimal balance =
                bankingService.getBalance(accountId);

        return ResponseEntity.ok(Map.of(
                "accountId", accountId,
                "balance", balance
        ));
    }

    // Administrator-only account status update
    @Operation(
    summary = "Update account status",
    description = "Activates or deactivates an account. Requires ADMIN role."
        )
    @PatchMapping("/{accountId}/status")
    public ResponseEntity<?> updateAccountStatus(
            @PathVariable Long accountId,
            @Valid @RequestBody AccountStatusRequest request
    ) {

        accountAuthorizationService.requireAdmin();

        bankingService.updateAccountStatus(
                accountId,
                request
        );

        return ResponseEntity.ok(Map.of(
                "message", "Account status updated successfully",
                "accountId", accountId,
                "status", request.getStatus()
        ));
    }
    @Operation(
        summary = "List own bank accounts",
        description = "Returns accounts belonging to the authenticated customer."
)
@GetMapping("/me")
public ResponseEntity<List<AccountSummaryResponse>>
        getMyAccounts() {

    return ResponseEntity.ok(
            customerAccountService.getMyAccounts()
    );
}
@Operation(
        summary = "List all bank accounts",
        description = "Returns all bank accounts. Requires ADMIN role."
)
@GetMapping
public ResponseEntity<List<AccountSummaryResponse>>
        getAllAccounts() {

    accountAuthorizationService.requireAdmin();

    return ResponseEntity.ok(
            bankingService.getAllAccounts()
    );
}
}
