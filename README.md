# BankFlow — Multi-Threaded Banking Transaction Processing System

A full-stack banking demonstration built using Java, Spring Boot, MySQL, HTML, CSS and JavaScript, with concurrent and transaction-safe financial processing.

The system demonstrates reliable financial transaction processing, concurrency control, idempotency, financial reconciliation, JWT authentication, role-based authorization and containerized deployment.

![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Backend-brightgreen)
![MySQL](https://img.shields.io/badge/MySQL-Database-blue)
![Docker](https://img.shields.io/badge/Docker-Enabled-blue)
![Tests](https://img.shields.io/badge/Tests-67%20Passed-brightgreen)
![API](https://img.shields.io/badge/API-17%20Operations-purple)

## Project Highlights

| Metric | Result |
|---|---|
| Benchmark transactions executed | 200,000 |
| Peak measured throughput | 643.91 transactions/sec |
| Maximum benchmark concurrency | 20 workers |
| Throughput improvement | 5.49x |
| Automated regression tests | 67 passed |
| Core API operations | 17 |
| Core database tables | 7 |
| Benchmark financial consistency | All checks passed |

## 1. Project Objectives

- Implement reliable banking transaction processing.
- Prevent duplicate financial transactions.
- Maintain financial consistency under concurrent workloads.
- Prevent overdrafts and partial fund transfers.
- Maintain transaction audit trails and failure records.
- Provide secure customer and administrator access.
- Measure system performance under concurrent workloads.
- Support containerized local deployment.

## 2. Core Features

### Account Management

- Customer account listing and administrator-wide account listing
- Customer registration
- Bank account creation
- Account balance enquiry
- Active and inactive account management
- Customer account ownership validation

### Financial Transactions

- Deposits
- Withdrawals
- Account-to-account fund transfers
- Paginated transaction history
- Transaction type filtering
- Idempotent transaction processing

### Transaction Safety

- ACID transaction management
- Atomic balance updates
- Deterministic account locking
- Concurrent transaction handling
- Overdraft prevention
- Duplicate transaction prevention
- Automatic transaction rollback
- Independent failure recording

### Security

- JWT-based authentication
- BCrypt password hashing
- Role-based access control
- Customer account ownership enforcement
- Administrator-only financial reports
- Centralized exception handling
- Request correlation IDs

### Financial Reporting

- Transaction summaries
- Daily transaction reports
- Account-level financial reports
- Failed transaction reports
- Banking system overview
- Balance and ledger reconciliation

### BankFlow Web Interface

- Public landing page, registration and login.
- Customer dashboard for personal accounts, balances, deposits, withdrawals, transfers and paginated transaction history.
- Administrator dashboard for banking overview, account search, account creation, status management and financial reports.
- Same-origin REST API integration using JWT bearer authentication.
- Responsive HTML, CSS and vanilla JavaScript; no separate frontend build required.

### Deployment

- Docker and Docker Compose
- Dedicated container network
- Persistent MySQL storage
- Environment-based configuration
- Non-root application container

## 3. Technology Stack

| Component | Technology |
|---|---|
| Programming Language | Java 25 |
| Backend Framework | Spring Boot |
| Frontend | HTML5, CSS3, JavaScript |
| Database | MySQL |
| Database Access | Spring JdbcTemplate |
| Security | Spring Security |
| Authentication | JWT |
| Password Hashing | BCrypt |
| Build Tool | Maven |
| API Documentation | Swagger / OpenAPI |
| Testing | JUnit and Spring Boot Test |
| Containerization | Docker and Docker Compose |
| Version Control | Git and GitHub |

## 4. System Architecture

```mermaid
flowchart TD
    A[BankFlow Web UI / REST Client / Swagger UI]
    B[Spring Security and JWT]
    C[REST Controllers]
    D[Business and Authorization Services]
    E[Transaction Execution Service]
    F[Repository Layer - JdbcTemplate]
    G[(MySQL Database)]

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
    E --> F
    F --> G
```

The application follows a layered architecture that separates
request handling, security, business logic, transaction
execution and database access.

Detailed documentation:

- [System Architecture](docs/architecture/system-architecture.md)
- [Entity Relationship Diagram](docs/architecture/er-diagram.md)
- [Transaction Sequence Diagrams](docs/architecture/transaction-sequence-diagrams.md)
- [Project Structure](docs/architecture/project-structure.md)

## 5. Database Design

The system contains seven core relational database tables.

| Table | Responsibility |
|---|---|
| customers | Customer information |
| accounts | Bank account balances and status |
| banking_transactions | Financial transaction ledger |
| transaction_requests | Idempotency reservations |
| transaction_audit | Transaction audit trail |
| failed_transactions | Failed transaction records |
| users | Authentication and authorization |

The local development environment uses separate databases:

- banking_system
- banking_system_test
- banking_system_benchmark

Database isolation prevents automated testing and benchmark
workloads from interfering with development records.

Database scripts are available in the database directory.

See [Database Documentation](database/README.md).

## 6. Transaction Processing

### Deposit

1. Authenticate and authorize the request.
2. Reserve the transaction UUID.
3. Validate the account and its status.
4. Atomically increase the account balance.
5. Insert the ledger and audit records.
6. Mark the transaction completed.
7. Commit the transaction.

### Withdrawal

Withdrawals use conditional atomic balance updates to
prevent overdrafts and concurrent overspending.

### Fund Transfer

Both accounts are locked in ascending account ID order.

The sender debit, receiver credit, ledger entries and audit
records are executed within a single database transaction.

A successful transfer creates two ledger entries with
unique transaction UUIDs and a shared operation UUID.

If the transfer fails, financial changes are rolled back.

### Idempotency

Each financial operation requires a unique transactionUuid.

Successful transaction identifiers cannot be reused to
execute another financial operation.

Duplicate requests return HTTP 409 Conflict.

### Failure Handling

Eligible failed operations are recorded independently
using REQUIRES_NEW transaction propagation.

This allows failure records to persist after financial
transaction rollback.

## 7. Local Installation

### Prerequisites

- Java 25
- Maven
- MySQL Server
- Git
- MySQL Workbench (optional)

### Clone the Repository

Clone this repository using its GitHub clone URL and
navigate to the banking-system directory.

### Database Configuration

Follow the instructions in database/README.md.

Use the provided schema and migration scripts to initialize
the required databases.

Configure local database credentials using the environment
variables and application configuration templates.

Use .env.example as a configuration reference.

The JWT signing secret must be a valid Base64-encoded
secret containing at least 32 random bytes.

Never commit actual credentials or signing secrets.

### Build the Application

```bash
mvn clean package -DskipTests
```

### Run the Application

```bash
mvn spring-boot:run
```

The application runs on:

http://localhost:8080

Ensure that the local MySQL server is running and all
required environment variables are configured.

## 8. Docker Deployment

### Prerequisites

- Docker Desktop
- Docker Compose
- Java 25
- Maven

### Configuration

Create a local .env file using .env.example as a reference.

Configure the following Docker environment variables:

| Variable | Purpose |
|---|---|
| MYSQL_ROOT_PASSWORD | MySQL root password |
| BANKING_DB_USERNAME | Application database username |
| BANKING_DB_PASSWORD | Application database password |
| BANKING_JWT_SECRET | JWT signing secret |
| BANKING_ADMIN_ENABLED | Administrator provisioning toggle |
| BANKING_ADMIN_USERNAME | Initial administrator username |
| BANKING_ADMIN_PASSWORD | Initial administrator password |

Use strong, independently generated secrets.

### Build and Start

```bash
mvn clean package -DskipTests
docker compose build app
docker compose up -d
docker compose ps
```

### Deployment Architecture

```mermaid
flowchart LR
    A[Client]

    subgraph Docker[Docker Compose]
        B[Spring Boot Application]
        C[(MySQL 8.4)]
        D[(Persistent Volume)]

        B -->|Internal Network| C
        C --- D
    end

    A -->|localhost:8080| B
```

### View Logs

```bash
docker compose logs -f app
```

### Stop Containers

```bash
docker compose down
```

The named MySQL volume preserves database records across
container recreation.

Do not use docker compose down -v unless permanent
deletion of the Docker database is intended.

### Docker Build Limitation

The Dockerfile uses a locally packaged executable JAR
because Maven dependency downloads inside Docker
encountered SSL connectivity errors.

After modifying application source code, rebuild the JAR
and Docker image before recreating the application container.

## Web Interface Usage

After starting the application, open `http://localhost:8080/` in a browser. Register a customer, sign in, create a personal account and perform simulated banking operations. Transfers use the receiver account ID. Administrators sign in using an account provisioned through the documented environment configuration; public registration creates customers, not administrators.

The frontend is served by Spring Boot from `src/main/resources/static/`. The HTML pages are publicly accessible shells; protected data and operations require server-side authentication and authorization. JWTs are stored in browser session storage and removed on logout.

## 9. REST API Documentation

Swagger UI:

http://localhost:8080/swagger-ui.html

OpenAPI specification:

http://localhost:8080/v3/api-docs

The application defines 17 core banking API operations across authentication, account management, transactions and financial reporting.

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |

### Account Management

| Method | Endpoint |
|---|---|
| POST | /api/accounts |
| POST | /api/accounts/me |
| GET | /api/accounts/me |
| GET | /api/accounts |
| GET | /api/accounts/{accountId}/balance |
| PATCH | /api/accounts/{accountId}/status |

### Financial Transactions

| Method | Endpoint |
|---|---|
| POST | /api/transactions/deposit |
| POST | /api/transactions/withdraw |
| POST | /api/transactions/transfer |
| GET | /api/transactions/account/{accountId} |

### Financial Reporting

| Method | Endpoint |
|---|---|
| GET | /api/reports/summary |
| GET | /api/reports/daily |
| GET | /api/reports/account/{accountId} |
| GET | /api/reports/failed |
| GET | /api/reports/overview |

For request examples and access requirements, see
[REST API Reference](docs/api/README.md).

## 10. Authentication and Authorization

The application supports two user roles:

### CUSTOMER

- Register and authenticate.
- Create personal bank accounts.
- List personal accounts and view their balances.
- Perform authorized financial transactions.
- View personal transaction history.

### ADMIN

- Create customer accounts.
- List and access accounts across the system.
- Manage account status.
- Access financial reporting APIs.
- Perform authorized banking operations.

Protected requests require the following HTTP header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

The default JWT expiration period is 30 minutes.

Administrator provisioning should be disabled after
successful initial administrator creation.

See [Security Documentation](docs/security/README.md).

## 11. Performance Benchmarking

The system was benchmarked using four concurrent
workloads of 50,000 financial operations each.

### Benchmark Configuration

- Accounts: 100
- Transactions per run: 50,000
- Total benchmark operations: 200,000
- Worker configurations: 1, 5, 10 and 20
- Operations: Deposits, withdrawals and transfers

### Benchmark Results

| Workers | Execution Time (s) | Throughput (ops/s) | Avg Latency (ms) | P95 (ms) | P99 (ms) |
|---|---:|---:|---:|---:|---:|
| 1 | 425.97 | 117.38 | 8.52 | 11.53 | 20.91 |
| 5 | 123.24 | 405.71 | 12.26 | 16.96 | 57.95 |
| 10 | 114.71 | 435.87 | 21.84 | 48.64 | 155.84 |
| 20 | 77.65 | 643.91 | 29.82 | 62.04 | 127.68 |

### Performance Improvements

- Peak throughput: 643.91 operations per second
- Throughput improvement: approximately 5.49x
- Execution time reduction: approximately 81.77%
- Successful benchmark operations: 200,000
- Failed benchmark operations: 0

### Financial Consistency

The benchmark validation checks confirmed:

- No negative account balances
- No invalid transfer ledger pairs
- Expected and actual operation counts matched
- Expected and actual total balances matched
- Financial consistency checks passed

These results were measured in a local service-layer
benchmark rather than an HTTP load test.

They represent observed performance under the tested
configuration, not guaranteed production throughput.

See [Performance Documentation](docs/performance/README.md).

## 12. Automated Testing

The final Day 17 regression suite completed with 67 passing automated tests across eight test classes.

| Metric | Result |
|---|---|
| Total tests | 67 |
| Passed | 67 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |

| Test class | Passed |
|---|---:|
| AuthenticationTest | 8 |
| BankingConcurrencyTest | 14 |
| BankingSystemApplicationTests | 1 |
| FinancialIntegrityTest | 5 |
| OpenApiIntegrationTest | 4 |
| ReportServiceTest | 7 |
| RequestCorrelationFilterTest | 2 |
| SecurityIntegrationTest | 26 |

Test coverage includes:

- Concurrent deposits
- Concurrent withdrawals
- Duplicate transaction prevention
- Opposite-direction transfers
- Transfer rollback
- Failed transaction recording
- Account status validation
- Transaction history pagination
- Financial reconciliation
- Financial reporting
- JWT authentication
- Account ownership authorization
- Request correlation
- OpenAPI documentation

### Run Tests

Configure the local test database and required environment
variables before running:

```bash
mvn clean test
```

Automated financial integration tests use the isolated
banking_system_test database.

## 13. Project Structure

```text
banking-system/
|-- src/
|   |-- main/
|   |   |-- java/banking_system/
|   |   |   |-- benchmark/
|   |   |   |-- config/
|   |   |   |-- controller/
|   |   |   |-- dto/
|   |   |   |-- exception/
|   |   |   |-- filter/
|   |   |   |-- model/
|   |   |   |-- repository/
|   |   |   |-- security/
|   |   |   `-- service/
|   |   `-- resources/
|   |       `-- static/
|   |           |-- index.html
|   |           |-- login.html
|   |           |-- register.html
|   |           |-- dashboard.html
|   |           |-- admin.html
|   |           |-- css/
|   |           `-- js/
|   `-- test/
|-- database/
|   |-- migrations/
|   `-- views/
|-- docs/
|   |-- architecture/
|   |-- api/
|   |-- performance/
|   `-- security/
|-- .env.example
|-- .dockerignore
|-- .gitignore
|-- compose.yaml
|-- Dockerfile
|-- pom.xml
`-- README.md
```

## 14. Security Considerations

- Passwords are stored as BCrypt hashes.
- JWT authentication is stateless.
- Customer account ownership is enforced.
- SQL queries use parameterized database access.
- Sensitive environment files are excluded from Git.
- Docker MySQL is not directly exposed to the host.
- The Docker application port is bound to localhost.
- The application container runs as a non-root user.

The system is intended for academic demonstration
and local development, not real-world banking.

## 15. Current Limitations

- Deposits represent simulated funding.
- No external payment gateway integration.
- No multi-factor authentication.
- No refresh token or token revocation mechanism.
- No production-grade rate limiting.
- No distributed deployment or high-availability setup.
- No production HTTPS configuration.
- Browser session storage is accessible to same-origin JavaScript; XSS prevention is important.
- Account listing is not paginated.
- Pending transaction retry identifiers are not retained across page reloads.
- Automated backend tests do not constitute comprehensive browser testing.
- Benchmarking measures service-layer performance.
- Docker image creation requires a locally packaged JAR.

## 16. Final Security Hardening

The final release includes:

- Duplicate account and customer conflict handling.
- Monetary precision and transaction amount validation.
- JWT expiration configuration validation.
- Expired JWT rejection.
- Tampered JWT rejection.
- Disabled user access prevention.
- Unauthorized funded account transfer prevention.
- Removal of unnecessary development endpoints.

## 17. Financial Reconciliation

The reconciliation view compares stored account balances
with successful financial ledger entries.

Controlled benchmark workloads passed financial
consistency validation.

Three historical development accounts contain unresolved
balance discrepancies totaling 30000.00.

These records have been preserved without artificial
transactions or manual balance modifications.

See [Financial Reconciliation](docs/architecture/financial-reconciliation.md)
for the investigation and documented limitations.


## 18. Future Enhancements

- Verified payment gateway integration
- Multi-factor authentication
- Refresh token management
- Transaction rate limiting
- Distributed transaction processing
- Redis caching
- Event-driven transaction notifications
- Centralized monitoring and observability
- CI/CD automation
- Persistent client-side retry tracking and expanded browser automation
- Automated database migration management
- Production deployment hardening

## 19. Documentation

| Document | Link |
|---|---|
| System Architecture | [View](docs/architecture/system-architecture.md) |
| ER Diagram | [View](docs/architecture/er-diagram.md) |
| Transaction Sequence Diagrams | [View](docs/architecture/transaction-sequence-diagrams.md) |
| Project Structure | [View](docs/architecture/project-structure.md) |
| API Reference | [View](docs/api/README.md) |
| Database Documentation | [View](database/README.md) |
| Performance Benchmarking | [View](docs/performance/README.md) |
| Security Documentation | [View](docs/security/README.md) |
| Financial Reconciliation | [View](docs/architecture/financial-reconciliation.md) |

## Author

**Kashish Nigam**

B.Tech Computer Science

Developed as a full-stack banking engineering project focused on
transaction reliability, database consistency, concurrency,
security and performance optimization.
