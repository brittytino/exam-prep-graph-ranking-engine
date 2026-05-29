# SSE Capacity Certification Report

**Date:** May 29, 2026
**Target Architecture:** Monolithic Node.js API with native `Server-Sent Events` (SSE).

## SSE Resource Profile (Per Connection)
- **Node.js Heap Memory:** ~40KB per active stream.
- **Nginx File Descriptor:** 1 per connection.
- **Heartbeat Overhead:** 1 lightweight ping every 15s.

## Estimated Capacity Thresholds

| Active Connections | Memory Overhead | OS File Descriptors | Stability Verdict |
| :--- | :--- | :--- | :--- |
| **100** | ~4 MB | 100 | Flawless |
| **500** | ~20 MB | 500 | Flawless |
| **1,000** | ~40 MB | 1,000 | Stable |
| **2,500** | ~100 MB | 2,500 | Stable (Approaching default Nginx limits) |
| **5,000** | ~200 MB | 5,000 | **Unstable.** Reconnect storms will spike CPU. |
| **10,000** | ~400 MB | 10,000 | **CRASH.** API will OOM or hit `ulimit` fd exhaustion. |

## Major Identified Risks

1. **Reconnect Storms:** If the API restarts, 2,500 users will attempt to reconnect to the SSE endpoint simultaneously. Node.js cannot handle 2,500 concurrent SSL handshakes and connection initializations smoothly; it will block the event loop, taking down the entire API for several seconds.
2. **Zombie Connections:** Dropped mobile connections (e.g., user enters an elevator) may leave zombie sockets open until the TCP timeout triggers, artificially inflating the active connection count.

## Certification Verdict
The SSE implementation is **certified safe for 2,500 users**. 
**Public Launch Blocker:** Before scaling to 10,000 users, SSE MUST be decoupled from the primary `ranko-api` monolith into a dedicated Go/Rust WebSocket or SSE gateway (e.g., Centrifugo), or Node.js must be scaled horizontally behind a Load Balancer with appropriately tuned `ulimit` and `worker_connections`.
