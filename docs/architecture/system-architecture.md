# System Architecture

## 1. Overview

The Banking Transaction Processing System is a full-stack application with a layered backend designed to handle secure, reliable and concurrent financial transactions.

The system supports account management, deposits, withdrawals, fund transfers, transaction history, financial reporting, authentication and authorization.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Java 25 |
| Backend Framework | Spring Boot |
| Frontend | HTML5, CSS3, JavaScript |
| Database | MySQL |
| Database Access | Spring JdbcTemplate |
| Authentication | JWT |
| Authorization | Spring Security |
| Build Tool | Maven |
| API Documentation | Swagger / OpenAPI |
| Containerization | Docker and Docker Compose |
| Testing | JUnit and Spring Boot Test |
| Version Control | Git and GitHub |

## 3. System Architecture Diagram

```mermaid
flowchart TD
    A[BankFlow Browser UI / Swagger UI / REST Client]
    B[Spring Security and JWT Filter]
    C[REST Controllers]
    D[Account Authorization Service]
    E[Banking Service]
    F[Authentication Service]
    G[Transaction Execution Service]
    H[Failed Transaction Service]
    I[Reporting Service]
    J[Repository Layer - JdbcTemplate]
    K[(MySQL Database)]
    L[(Persistent Docker Volume)]

    A --> B
    B --> C
    C --> D
    C --> E
    C --> F
    C --> I
    D --> J
    E --> G
    E --> H
    E --> J
    F --> J
    G --> J
    H --> J
    I --> J
    J --> K
    K --- L
```

## 4. Architecture Components

### Client Layer
BankFlow provides landing, registration, login, customer and administrator pages served by Spring Boot. JavaScript calls same-origin REST APIs using JWT bearer authentication. Swagger UI, Postman and other HTTP clients also provide API access. Server-side authorization remains authoritative.

### Security Layer
Validates JWT tokens and enforces role-based access control for administrators and customers.

### Controller Layer
Handles incoming HTTP requests, request validation and API responses.

### Service Layer
Implements banking business logic, account authorization and financial reporting.

### Transaction Execution Layer
Ensures atomic financial operations using database transactions, idempotency reservations and deterministic account locking.

### Repository Layer
Executes parameterized SQL queries using JdbcTemplate.

### Database Layer
Stores customers, accounts, financial transactions, transaction requests, audit records, failed transactions and user credentials.

## 5. Transaction Safety

- ACID transaction management
- Atomic balance updates
- Duplicate transaction prevention
- Deterministic account locking
- Overdraft prevention
- Transaction rollback
- Independent failure logging
- Financial reconciliation

## 6. Deployment Architecture

```mermaid
flowchart LR
    A[BankFlow Browser / Swagger UI]

    subgraph Docker[Docker Compose Environment]
        B[Spring Boot Application]
        C[(MySQL 8.4)]
        D[(Persistent MySQL Volume)]

        B -->|Internal Network - 3306| C
        C --- D
    end

    A -->|localhost:8080| B
```

The application and database run in separate Docker containers connected through a dedicated bridge network.

The MySQL database is not directly exposed to the host. A named Docker volume preserves database records across container recreation.

## 7. Design Principles

- Separation of concerns
- Data consistency
- Concurrency safety
- Secure access control
- Auditability
- Maintainability
- Reproducible local deployment

## 8. Current Limitations

- The system is designed for academic demonstration and local development.
- Customer deposits simulate funding rather than integrating with a real payment gateway.
- Production deployment would require additional security and operational controls.
- The Docker image currently requires a locally packaged application JAR.
