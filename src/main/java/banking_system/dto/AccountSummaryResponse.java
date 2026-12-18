package banking_system.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AccountSummaryResponse(
        Long accountId,
        String accountNumber,
        String customerName,
        BigDecimal balance,
        String status,
        LocalDateTime createdAt
) {
}
