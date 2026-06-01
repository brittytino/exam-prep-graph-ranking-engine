# ADR 005: PostgreSQL Relational Data Modeling

## Context
Ranko manages highly structured relational data (Users, Subscriptions, Tests, Answers, Wallets) requiring strict ACID compliance. 

## Decision
We adopted **PostgreSQL** as the primary datastore, utilizing declarative table partitioning (`RANGE` by month) for high-velocity logs (`test_attempt_answers`) and `PgBouncer` for connection multiplexing.

## Tradeoffs
**Pros:** Unmatched relational integrity. Prisma integrates seamlessly. Advanced features like Materialized Views allow us to offload analytics internally.
**Cons:** Vertical scaling has a hard limit. Unlike NoSQL or Spanner, multi-master writes in standard PostgreSQL are difficult, capping write-throughput at the limit of the primary `db.r7g.xlarge` instance.

## Alternatives Rejected
- **MongoDB:** Rejected. Financial transactions (Wallet, Revenue Splits) require strict Schema validation and ACID transactions, which are significantly harder to enforce safely in Document DBs.
