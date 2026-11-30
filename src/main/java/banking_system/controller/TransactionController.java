
package banking_system.controller;

import banking_system.dto.TransactionRequest;
import banking_system.dto.TransferRequest;
import banking_system.service.BankingService;
import banking_system.security.AccountAuthorizationService;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
@Tag(
    name = "03. Banking Transactions",
    description = "Deposits, withdrawals, transfers and transaction history"
)
@SecurityRequirement(name = "bearerAuth")
public class TransactionController {

    private final BankingService bankingService;

    private final AccountAuthorizationService
            accountAuthorizationService;

    public TransactionController(
            BankingService bankingService,
            AccountAuthorizationService accountAuthorizationService
    ) {
        this.bankingService = bankingService;
        this.accountAuthorizationService =
                accountAuthorizationService;
    }
@ApiResponses({
    @ApiResponse(responseCode = "200", description = "Deposit successful"),
    @ApiResponse(responseCode = "400", description = "Invalid request"),
    @ApiResponse(responseCode = "401", description = "Authentication required"),
    @ApiResponse(responseCode = "403", description = "Access denied"),
    @ApiResponse(responseCode = "404", description = "Account not found"),
    @ApiResponse(responseCode = "409", description = "Duplicate transaction or inactive account")
})
    @Operation(
    summary = "Deposit funds",
    description = "Performs a simulated deposit using a unique transaction UUID."
)
    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(
            @Valid @RequestBody TransactionRequest request
    ) {

        accountAuthorizationService.requireAccountAccess(
                request.getAccountId()
        );

        BigDecimal balance = bankingService.deposit(request);

        return ResponseEntity.ok(Map.of(
                "message", "Deposit successful",
                "newBalance", balance
        ));
    }
@ApiResponses({
    @ApiResponse(responseCode = "200", description = "Transaction successful"),
    @ApiResponse(responseCode = "400", description = "Invalid request or insufficient balance"),
    @ApiResponse(responseCode = "401", description = "Authentication required"),
    @ApiResponse(responseCode = "403", description = "Access denied"),
    @ApiResponse(responseCode = "404", description = "Account not found"),
    @ApiResponse(responseCode = "409", description = "Duplicate transaction or inactive account")
})
    @Operation(
    summary = "Transfer funds",
    description = "Performs an atomic fund transfer with account ownership validation and deterministic locking."
)
    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(
            @Valid @RequestBody TransferRequest request
    ) {

        accountAuthorizationService.requireAccountAccess(
                request.getSenderAccountId()
        );

        bankingService.transfer(request);

        return ResponseEntity.ok(Map.of(
                "message", "Transfer successful",
                "transactionUuid", request.getTransactionUuid()
        ));
    }
@ApiResponses({
    @ApiResponse(responseCode = "200", description = "Transaction successful"),
    @ApiResponse(responseCode = "400", description = "Invalid request or insufficient balance"),
    @ApiResponse(responseCode = "401", description = "Authentication required"),
    @ApiResponse(responseCode = "403", description = "Access denied"),
    @ApiResponse(responseCode = "404", description = "Account not found"),
    @ApiResponse(responseCode = "409", description = "Duplicate transaction or inactive account")
})
    @Operation(
    summary = "Withdraw funds",
    description = "Withdraws funds with balance validation and overdraft protection."
)
    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(
            @Valid @RequestBody TransactionRequest request
    ) {

        accountAuthorizationService.requireAccountAccess(
                request.getAccountId()
        );

        BigDecimal balance = bankingService.withdraw(request);

        return ResponseEntity.ok(Map.of(
                "message", "Withdrawal successful",
                "newBalance", balance
        ));
    }
    @Operation(
    summary = "Get transaction history",
    description = "Returns paginated transaction records with optional transaction type filtering."
)
    @GetMapping("/account/{accountId}")
    public ResponseEntity<?> getTransactionHistory(
            @PathVariable Long accountId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String type
    ) {

        accountAuthorizationService.requireAccountAccess(
                accountId
        );

        return ResponseEntity.ok(
                bankingService.getTransactionHistory(
                        accountId,
                        type,
                        page,
                        size
                )
        );
    }
}
