# ADR 002: Usage of Prisma ORM

## Context
We need a type-safe way to query PostgreSQL that integrates cleanly into a TypeScript monolithic codebase, ensuring that schema migrations are highly visible and version controlled.

## Decision
We adopted **Prisma** as our ORM and migration engine.

## Tradeoffs
**Pros:** Excellent Developer Experience. Generates strict types based on the schema. Easy integration with `@prisma/extension-read-replicas` for load balancing.
**Cons:** The Prisma Rust Query Engine has a heavy memory footprint. Advanced raw SQL (like Window Functions) requires `prisma.$queryRaw`, breaking type-safety.

## Alternatives Rejected
- **TypeORM / Sequelize:** Rejected due to runtime mapping bugs and less rigorous type safety.
- **Kysely:** Excellent query builder, but lacks the robust migration engine of Prisma.
