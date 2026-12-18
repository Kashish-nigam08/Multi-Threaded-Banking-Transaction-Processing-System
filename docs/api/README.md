# REST API Reference
The application exposes 17 core banking REST API operations.
The auxiliary development endpoint was removed during final security hardening.

## 1. Base URL

http://localhost:8080

## 2. Interactive API Documentation

Swagger UI:
http://localhost:8080/swagger-ui.html

OpenAPI specification:
http://localhost:8080/v3/api-docs

## 3. Authentication

Protected endpoints require a valid JWT access token.

Authorization header:

Authorization: Bearer <JWT_TOKEN>

JWT access tokens expire after 30 minutes under the
default configuration.

## 4. Authentication APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |

## 5. Account Management APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/accounts | ADMIN |
| POST | /api/accounts/me | CUSTOMER |
| GET | /api/accounts/me | CUSTOMER |
| GET | /api/accounts | ADMIN |
| GET | /api/accounts/{accountId}/balance | CUSTOMER / ADMIN |
| PATCH | /api/accounts/{accountId}/status | ADMIN |

Customers can access only their own accounts.
Administrators can access accounts across the system.

## 6. Transaction APIs

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/transactions/deposit | CUSTOMER / ADMIN |
| POST | /api/transactions/withdraw | CUSTOMER / ADMIN |
| POST | /api/transactions/transfer | CUSTOMER / ADMIN |
| GET | /api/transactions/account/{accountId} | CUSTOMER / ADMIN |

Account ownership is enforced for customer operations.

For transfers, customers must own the sender account.

## 7. Financial Reporting APIs

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/reports/summary | ADMIN |
| GET | /api/reports/daily | ADMIN |
| GET | /api/reports/account/{accountId} | ADMIN |
| GET | /api/reports/failed | ADMIN |
| GET | /api/reports/overview | ADMIN |

## 8. Example Requests

Example credentials below are illustrative only; choose your own unique password.

### Register Customer

POST /api/auth/register

```json
{
  "fullName": "Demo Customer",
  "email": "demo@example.com",
  "username": "demo_customer",
  "password": "ExamplePassword@123"
}
```

### Login

POST /api/auth/login

```json
{
  "username": "demo_customer",
  "password": "ExamplePassword@123"
}
```

### Create Customer Account

POST /api/accounts/me

```json
{
  "accountNumber": "9000000010"
}
```

### List Accounts

`GET /api/accounts/me` lists the authenticated customer’s accounts.
`GET /api/accounts` lists accounts across the system for administrators.
Both return account summaries with accountId, accountNumber, customerName, balance and status. Lists are currently unpaginated.

### Deposit

POST /api/transactions/deposit

```json
{
  "accountId": 1,
  "amount": 5000.00,
  "transactionUuid": "DEMO-DEP-001"
}
```

### Withdrawal

POST /api/transactions/withdraw

```json
{
  "accountId": 1,
  "amount": 1000.00,
  "transactionUuid": "DEMO-WDR-001"
}
```

### Transfer

POST /api/transactions/transfer

```json
{
  "senderAccountId": 1,
  "receiverAccountId": 2,
  "amount": 1500.00,
  "transactionUuid": "DEMO-TRF-001"
}
```

Account IDs and transaction UUIDs are illustrative.
Use existing account IDs and unique operation identifiers.

### Transaction History

GET /api/transactions/account/1?page=0&size=10

Optional transaction type filtering:

GET /api/transactions/account/1?page=0&size=10&type=DEPOSIT

### Daily Transaction Report

GET /api/reports/daily?startDate=2026-01-01&endDate=2026-01-31

## 9. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 OK | Successful operation |
| 201 Created | Successful customer registration or customer account creation |
| 400 Bad Request | Invalid input or insufficient balance |
| 401 Unauthorized | Missing or invalid authentication |
| 403 Forbidden | Insufficient permissions |
| 404 Not Found | Account not found |
| 409 Conflict | Duplicate identifier or inactive account |
| 500 Internal Server Error | Unexpected server error |

## 10. Idempotency

Financial transaction requests require a transactionUuid.

A successfully processed UUID cannot be reused to execute
another financial operation.

Duplicate transaction requests return HTTP 409 Conflict.

Eligible failed operations may be retried using the same
UUID after the original reservation has rolled back.

## 11. Request Correlation

Requests are associated with an X-Correlation-ID for
logging and traceability.

## 12. Security

- JWT-based stateless authentication
- BCrypt password hashing
- Role-based authorization
- Customer account ownership validation
- Request validation
- Centralized exception handling

## 13. Limitations

The APIs are designed for academic demonstration and
local development.

Deposits represent simulated funding rather than verified
external payment transactions.

Swagger provides interactive request and response schemas.
Production deployment requires additional security controls.
