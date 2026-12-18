# Database Setup

The Banking Transaction Processing System uses MySQL with three isolated database environments.

## Database Environments

| Database | Purpose |
|---|---|
| banking_system | Application development |
| banking_system_test | Automated integration testing |
| banking_system_benchmark | Concurrent performance benchmarking |

## Database Tables

- customers
- accounts
- banking_transactions
- transaction_requests
- transaction_audit
- failed_transactions
- users

## Installation

1. Install MySQL Server and MySQL Workbench.
2. Execute `setup.sql` to create the database environments.
3. Select each newly created, empty database.
4. Execute `schema.sql` separately in each database.
5. Execute `migrations/V2__create_users_table.sql` in each database.
6. Execute `views/account_reconciliation_view.sql` in the required database.
7. Configure the Spring Boot datasource credentials.

## Performance Indexes

Existing performance indexes are included in the exported schema. The `indexes.sql` file documents candidate and expected performance indexes.

Verify existing indexes before creating additional ones.

## Security

Database passwords must not be committed to version control. Configure credentials through environment variables.

## Safety

- Never execute benchmark workloads against the development database.
- Never execute automated corruption tests against production data.
- Back up existing databases before making schema changes.
- The schema initialization script is intended for empty databases.
- Benchmark execution resets the benchmark database before each workload.
## Authentication Database Migration

Execute migrations/V2__create_users_table.sql
in each database environment after initializing
the base schema.

The users table stores authentication identities,
BCrypt password hashes, customer references,
roles and account-enabled status.

Supported roles:
- CUSTOMER
- ADMIN

Public registration creates CUSTOMER users only.

The repair_test_account_foreign_key.sql script
is a one-time repair for existing test databases
with a missing accounts-to-customers foreign key.
It is not required for fresh installations.

## Interactive API Documentation

The Banking Transaction Processing System integrates Swagger UI and OpenAPI 3 for interactive REST API documentation.

### Access Swagger

Start the Spring Boot application and open:

- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI specification: http://localhost:8080/v3/api-docs

### API Categories

| Category | Endpoints |
|---|---:|
| Authentication | 2 |
| Account Management | 6 |
| Banking Transactions | 4 |
| Financial Reports | 5 |
| Total | 17 |

### JWT Authentication in Swagger

1. Execute POST /api/auth/login using valid credentials.
2. Copy the JWT from the response.
3. Click the Authorize button.
4. Enter the JWT without the Bearer prefix.
5. Execute protected banking endpoints.

Role-based authorization and account ownership restrictions apply to all protected endpoints.

### Automated Testing

| Test Category | Tests |
|---|---:|
| Core banking, application startup, concurrency, reporting and financial integrity | 27 |
| Authentication | 8 |
| HTTP security integration | 26 |
| OpenAPI integration | 4 |
| Request correlation | 2 |
| Total | 67 |

Run the complete test suite using:

```bash
mvn clean test
```

Swagger documentation is publicly accessible for local development and academic demonstrations. Production deployments should restrict or disable documentation access.

## Docker Deployment

The Banking Transaction Processing System supports containerized local deployment using Docker and Docker Compose.

### Container Architecture

- **Application:** Spring Boot with Java 25.
- **Database:** MySQL 8.4.
- **Networking:** Dedicated Docker bridge network.
- **Storage:** Persistent MySQL named volume.
- **Configuration:** Environment variables and Docker-specific Spring profile.
- **Security:** Non-root application container, JWT authentication and role-based authorization.

### Prerequisites

- Docker Desktop
- Java 25
- Maven
- Docker Compose

### Build and Run

1. Copy `.env.example` to `.env` if a local environment file does not already exist.
2. Configure database credentials, JWT secret and administrator credentials.
3. Build the application JAR:

   ```bash
   mvn clean package -DskipTests
   ```

4. Build the Docker image:

   ```bash
   docker compose build app
   ```

5. Start the containers:

   ```bash
   docker compose up -d
   ```

6. Check container status:

   ```bash
   docker compose ps
   ```

### Access the Application

- Application: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI documentation: http://localhost:8080/v3/api-docs

### View Application Logs

```bash
docker compose logs -f app
```

### Stop the Application

```bash
docker compose down
```

The MySQL named volume preserves database records across container restarts and recreation.

### Security Considerations

- Environment secrets must never be committed to GitHub.
- MySQL is accessible through the internal Docker network.
- Administrator provisioning should be disabled after initial setup.
- The application port is bound to localhost.
- This configuration is intended for local development and demonstration, not production deployment.

### Build Limitation

The current Dockerfile uses a locally built executable JAR because Maven dependency downloads inside Docker encountered SSL connectivity errors. Rebuild the JAR and Docker image after modifying application source code.
