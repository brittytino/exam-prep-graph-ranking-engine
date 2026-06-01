# ADR 004: Migration to Centrifugo for Realtime

## Context
Ranko requires realtime bidirectional syncing for active test sessions and leaderboards. Phase 1-7 utilized native Node.js Server-Sent Events (SSE). At 10,000 concurrent users, Node.js exhausts its heap memory buffering sockets, and Nginx runs out of file descriptors, crashing the entire API.

## Decision
We adopted **Centrifugo (Go)** as a dedicated realtime gateway.
The Node.js API handles HTTP logic and emits Pub/Sub events. Centrifugo handles the actual WebSocket persistent connections with the clients.

## Tradeoffs
**Pros:** Go is vastly more memory-efficient at connection pooling. The Node.js event loop is completely freed.
**Cons:** Introduces a new infrastructure dependency. Requires maintaining JWT authentication symmetry between Node.js and Centrifugo.

## Alternatives Rejected
- **Socket.IO:** Rejected because it runs on Node.js, meaning it suffers from the same Event Loop bottlenecks as native SSE at extreme scale.
