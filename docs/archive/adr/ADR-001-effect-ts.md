# ADR 001: Usage of Effect TS for Business Logic

## Context
Qubra handles complex educational state and financial transactions (Wallet balances, Revenue splitting). Raw Promises in Node.js lack native mechanisms for robust retry logic, granular error tracking, and pure functional composition, leading to "Callback Hell" or unhandled promise rejections.

## Decision
We adopted **Effect TS** as the core standard library for backend business logic. 
Every controller must delegate to a Service layer returning an `Effect<Success, KnownError, Requirements>`.

## Tradeoffs
**Pros:** Mathematical safety. Impossible to drop errors silently. Built-in retry/backoff logic for third-party webhooks.
**Cons:** Steep learning curve for new developers. Syntax is highly opinionated compared to standard `async/await`.

## Alternatives Rejected
- **Raw async/await:** Rejected due to lack of type-safe error boundaries (everything throws `unknown`).
- **fp-ts:** Rejected due to poorer ergonomics and lack of a built-in asynchronous runtime scheduler.
