# Transaction Sequence Diagrams

## 1. Overview

This document describes the internal execution flow of
deposit, withdrawal and fund transfer operations.

Each financial operation uses transaction management,
idempotency validation, account validation, audit logging
and independent failure recording.

## 2. Deposit Sequence Diagram

```mermaid
sequenceDiagram
    actor Client
    participant Security as Spring Security
    participant Controller as TransactionController
    participant Service as BankingService
    participant Execution as TransactionExecutionService
    participant DB as MySQL
    participant Failure as FailedTransactionService

    Client->>Security: POST /api/transactions/deposit
    Security->>Security: Validate JWT and role
    Security->>Controller: Authorized request
    Controller->>Controller: Validate account access
    Controller->>Service: deposit(request)
    Service->>Execution: Execute deposit
    Execution->>DB: Begin transaction
    Execution->>DB: Reserve transaction UUID
    Execution->>DB: Validate account and status

    alt Valid transaction
        Execution->>DB: Atomically increase balance
        Execution->>DB: Insert ledger entry
        Execution->>DB: Insert audit record
        Execution->>DB: Mark transaction completed
        Execution->>DB: Commit transaction
        Execution-->>Service: Updated balance
        Service-->>Controller: Success
        Controller-->>Client: 200 OK
    else Transaction rejected
        Execution->>DB: Rollback transaction
        Execution-->>Service: Banking exception
        Service->>Failure: Record eligible failure
        Failure->>DB: Independent transaction
        Service-->>Controller: Propagate exception
        Controller-->>Client: Error response
    end
```

### Deposit Safety

- Unique transaction UUID prevents duplicate deposits.
- Atomic balance updates prevent lost updates.
- Inactive accounts cannot receive deposits.
- Balance updates and ledger entries commit together.
- Failed operations do not modify account balances.

## 3. Withdrawal Sequence Diagram

```mermaid
sequenceDiagram
    actor Client
    participant Security as Spring Security
    participant Controller as TransactionController
    participant Service as BankingService
    participant Execution as TransactionExecutionService
    participant DB as MySQL
    participant Failure as FailedTransactionService

    Client->>Security: POST /api/transactions/withdraw
    Security->>Security: Validate JWT and role
    Security->>Controller: Authorized request
    Controller->>Controller: Validate account access
    Controller->>Service: withdraw(request)
    Service->>Execution: Execute withdrawal
    Execution->>DB: Begin transaction
    Execution->>DB: Reserve transaction UUID
    Execution->>DB: Validate account and status
    Execution->>DB: Conditional atomic balance deduction

    alt Sufficient balance
        Execution->>DB: Insert ledger entry
        Execution->>DB: Insert audit record
        Execution->>DB: Mark transaction completed
        Execution->>DB: Commit transaction
        Execution-->>Service: Updated balance
        Service-->>Controller: Success
        Controller-->>Client: 200 OK
    else Insufficient balance or invalid account
        Execution->>DB: Rollback transaction
        Execution-->>Service: Banking exception
        Service->>Failure: Record eligible failure
        Failure->>DB: Independent transaction
        Service-->>Controller: Propagate exception
        Controller-->>Client: Error response
    end
```

### Withdrawal Safety

- Conditional SQL updates prevent overdrafts.
- Concurrent withdrawals cannot spend the same funds.
- Failed withdrawals roll back financial changes.
- Eligible failures are recorded independently.
- Rolled-back transaction reservations allow valid retries.

## 4. Fund Transfer Sequence Diagram

```mermaid
sequenceDiagram
    actor Client
    participant Security as Spring Security
    participant Controller as TransactionController
    participant Service as BankingService
    participant Execution as TransactionExecutionService
    participant DB as MySQL
    participant Failure as FailedTransactionService

    Client->>Security: POST /api/transactions/transfer
    Security->>Security: Validate JWT and role
    Security->>Controller: Authorized request
    Controller->>Controller: Validate sender access
    Controller->>Service: transfer(request)
    Service->>Execution: Execute transfer
    Execution->>DB: Begin transaction
    Execution->>DB: Reserve transaction UUID
    Execution->>DB: Lock lower account ID
    Execution->>DB: Lock higher account ID
    Execution->>DB: Validate both accounts

    alt Valid accounts and sufficient funds
        Execution->>DB: Debit sender account
        Execution->>DB: Credit receiver account
        Execution->>DB: Insert sender ledger entry
        Execution->>DB: Insert receiver ledger entry
        Execution->>DB: Insert audit records
        Execution->>DB: Mark transaction completed
        Execution->>DB: Commit transaction
        Execution-->>Service: Transfer successful
        Service-->>Controller: Success
        Controller-->>Client: 200 OK
    else Transfer rejected
        Execution->>DB: Rollback all changes
        Execution-->>Service: Banking exception
        Service->>Failure: Record eligible failure
        Failure->>DB: Independent transaction
        Service-->>Controller: Propagate exception
        Controller-->>Client: Error response
    end
```

### Transfer Safety

- Both accounts are locked in ascending account ID order.
- Deterministic locking reduces deadlock risk.
- Debit and credit execute in the same database transaction.
- Both ledger entries share a common operation UUID.
- Individual ledger entries have unique transaction UUIDs.
- Failed transfers cannot leave partial financial updates.
- Total funds across both accounts are preserved.

## 5. Transaction Failure Handling

Financial operations are executed inside Spring-managed
database transactions.

When an operation fails, its financial changes are rolled
back. Eligible failures are recorded through an independent
transaction using REQUIRES_NEW propagation.

This separates financial transaction integrity from
failure-record persistence.

## 6. API Error Responses

| Scenario | HTTP Status |
|---|---|
| Successful transaction | 200 OK |
| Invalid request | 400 Bad Request |
| Insufficient balance | 400 Bad Request |
| Missing or invalid authentication | 401 Unauthorized |
| Unauthorized account access | 403 Forbidden |
| Account not found | 404 Not Found |
| Duplicate transaction UUID | 409 Conflict |
| Inactive account | 409 Conflict |
| Unexpected server error | 500 Internal Server Error |

## 7. Transaction Guarantees

| Property | Implementation |
|---|---|
| Atomicity | Spring-managed database transactions |
| Consistency | Validation, constraints and reconciliation |
| Isolation | Atomic SQL updates and row-level locking |
| Durability | MySQL InnoDB persistent storage |
| Idempotency | Unique transaction request UUID |
| Auditability | Transaction audit and failure records |
| Authorization | JWT, roles and account ownership |
| Concurrency | Atomic updates and deterministic locking |
