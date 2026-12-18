# Project Directory Structure

## 1. Overview

The Banking Transaction Processing System follows a modular,
layered architecture that separates business logic, security,
database access, benchmarking, configuration and testing.

## 2. Directory Structure

```text
banking-system/
|
|-- src/
|   |-- main/
|   |   |-- java/banking_system/
|   |   |   |-- BankingSystemApplication.java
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
|   |   |
|   |   `-- resources/
|   |       |-- application.properties
|   |       |-- application-example.properties
|   |       |-- application-benchmark.properties
|   |       |-- application-docker.properties
|   |       |-- static/
|   |       |   |-- index.html
|   |       |   |-- login.html
|   |       |   |-- register.html
|   |       |   |-- dashboard.html
|   |       |   |-- admin.html
|   |       |   |-- css/style.css
|   |       |   `-- js/
|   |       |       |-- api.js
|   |       |       |-- auth.js
|   |       |       |-- dashboard.js
|   |       |       `-- admin.js
|   |       `-- templates/
|   |
|   `-- test/
|       |-- java/banking_system/
|       `-- resources/
|           `-- application-test.properties
|
|-- database/
|   |-- schema.sql
|   |-- setup.sql
|   |-- indexes.sql
|   |-- README.md
|   |-- migrations/
|   |   `-- V2__create_users_table.sql
|   `-- views/
|       `-- account_reconciliation_view.sql
|
|-- docs/
|   |-- architecture/
|   |-- api/
|   |-- performance/
|   `-- security/
|
|-- .mvn/
|-- .env.example
|-- .dockerignore
|-- .gitignore
|-- .gitattributes
|-- compose.yaml
|-- Dockerfile
|-- mvnw
|-- mvnw.cmd
`-- pom.xml
```

## 3. Java Package Responsibilities

| Package | Responsibility |
|---|---|
| benchmark | Concurrent workload generation, performance measurement and financial consistency validation |
| config | Spring Security, OpenAPI and administrator initialization |
| controller | REST API endpoints |
| dto | Request and response data structures |
| exception | Custom banking exceptions and centralized error handling |
| filter | Request correlation and traceability |
| model | User and role representations |
| repository | SQL queries and database access |
| security | JWT processing, authentication and account authorization |
| service | Business logic and financial transaction execution |

## 4. Core Service Components

| Class | Responsibility |
|---|---|
| BankingService | Coordinates banking operations |
| TransactionExecutionService | Executes atomic financial transactions |
| FailedTransactionService | Independently records eligible failed operations |
| CustomerAccountService | Creates and lists accounts for authenticated customers |
| AuthService | User registration and authentication |
| ReportService | Financial reporting and aggregation |

## 5. Repository Components

| Class | Responsibility |
|---|---|
| AccountRepository | Customer, account, transaction and audit database operations |
| ReportRepository | Financial reporting queries |
| UserRepository | User authentication and identity persistence |

## 6. Benchmarking Components

| Class | Responsibility |
|---|---|
| BenchmarkAccountGenerator | Generates benchmark accounts |
| BenchmarkConsistencyValidator | Validates financial consistency |
| BenchmarkDataReset | Resets benchmark data |
| BenchmarkEngine | Executes concurrent transaction workloads |
| BenchmarkExecutionLock | Prevents overlapping benchmark executions |
| BenchmarkReportExporter | Exports performance results |
| BenchmarkResult | Represents benchmark measurements |
| BenchmarkRunner | Coordinates benchmark execution |

## 7. Automated Testing

The project contains eight automated test classes.

| Test Class | Purpose |
|---|---|
| AuthenticationTest | Registration, login and JWT validation |
| BankingConcurrencyTest | Concurrent transactions and financial safety |
| BankingSystemApplicationTests | Application context initialization |
| FinancialIntegrityTest | Balance and ledger reconciliation |
| OpenApiIntegrationTest | API documentation verification |
| ReportServiceTest | Financial reporting correctness |
| RequestCorrelationFilterTest | Request correlation verification |
| SecurityIntegrationTest | Authentication and authorization enforcement |

The latest regression suite passed 67 tests with zero failures, errors or skips.

## 8. Configuration Profiles

| Profile | Purpose |
|---|---|
| Default | Local application development |
| test | Isolated automated testing |
| benchmark | Performance and concurrency benchmarking |
| docker | Containerized application execution |

## 9. Database Isolation

The local development environment uses three separate databases.

- banking_system
- banking_system_test
- banking_system_benchmark

Docker uses an independent MySQL instance with persistent
volume storage.

## 10. Generated and Sensitive Files

The target directory contains generated Maven build artifacts.

The .env file contains sensitive environment configuration
and must not be committed to version control.

The directory tree intentionally excludes generated artifacts,
temporary schema exports and private environment files.
