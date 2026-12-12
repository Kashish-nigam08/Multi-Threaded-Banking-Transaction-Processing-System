# Entity Relationship Diagram

## 1. Database Overview

The Banking Transaction Processing System uses a relational MySQL database consisting of seven core tables.

The database stores customer information, bank accounts, financial transactions, authentication credentials, transaction requests, audit logs and failed transaction records.

## 2. Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ ACCOUNTS : owns
    ACCOUNTS ||--o{ BANKING_TRANSACTIONS : records
    CUSTOMERS o|--o| USERS : associated_with

    CUSTOMERS {
        bigint customer_id PK
        varchar(100) full_name
        varchar(150) email UK
        timestamp created_at
    }

    ACCOUNTS {
        bigint account_id PK
        varchar(20) account_number UK
        bigint customer_id FK
        decimal(15,2) balance
        bigint version
        timestamp created_at
        enum status
    }

    BANKING_TRANSACTIONS {
        bigint transaction_id PK
        varchar(100) transaction_uuid UK
        bigint account_id FK
        enum transaction_type
        decimal(15,2) amount
        enum status
        varchar(255) description
        timestamp created_at
        varchar(100) operation_uuid
    }

    TRANSACTION_REQUESTS {
        varchar(100) transaction_uuid PK
        varchar(30) transaction_type
        varchar(20) status
        timestamp created_at
    }

    TRANSACTION_AUDIT {
        bigint audit_id PK
        varchar(100) transaction_uuid
        bigint account_id
        varchar(50) action
        varchar(500) details
        timestamp created_at
    }

    FAILED_TRANSACTIONS {
        bigint failure_id PK
        varchar(100) transaction_uuid
        bigint account_id
        varchar(30) transaction_type
        decimal(15,2) amount
        varchar(500) failure_reason
        timestamp created_at
    }

    USERS {
        bigint user_id PK
        bigint customer_id FK,UK
        varchar(100) username UK
        varchar(255) password_hash
        enum role
        tinyint enabled
        timestamp created_at
    }
```

## 3. Entity Descriptions

| Entity | Responsibility |
|---|---|
| customers | Stores customer identity and contact information |
| accounts | Maintains bank account balances and status |
| banking_transactions | Stores financial transaction ledger entries |
| transaction_requests | Supports idempotency and duplicate prevention |
| transaction_audit | Maintains an audit trail of banking operations |
| failed_transactions | Records unsuccessful transaction attempts |
| users | Stores authentication credentials and authorization roles |

## 4. Foreign Key Constraints

| Constraint | Source Column | Referenced Column |
|---|---|---|
| fk_account_customer | accounts.customer_id | customers.customer_id |
| fk_transaction_account | banking_transactions.account_id | accounts.account_id |
| fk_users_customer | users.customer_id | customers.customer_id |

## 5. Logical Relationships

The following associations are maintained by application logic rather than database foreign key constraints.

- transaction_requests.transaction_uuid is associated with banking_transactions.operation_uuid.
- transaction_audit.transaction_uuid identifies the audited operation.
- failed_transactions.transaction_uuid identifies the failed operation.
- Audit and failure records may contain account identifiers.

A successful fund transfer creates two ledger entries with different transaction UUIDs and a shared operation UUID.

Failed transaction records are stored independently so that unsuccessful operations can be recorded even after transaction rollback.

## 6. Database Integrity

- Primary keys uniquely identify database records.
- Foreign keys enforce customer and account relationships.
- Unique account numbers prevent duplicate account identities.
- Unique transaction request identifiers support idempotency.
- DECIMAL(15,2) provides fixed-point monetary storage.
- Unique usernames and email addresses prevent duplicate identities.
- Account status supports active and inactive account management.
- Password hashes are stored instead of plaintext passwords.

## 7. Schema Verification

The ER diagram is based on the actual banking_system database schema extracted from MySQL information_schema.

Only verified foreign key constraints are represented as physical relationships. Other associations are documented separately as logical relationships.
