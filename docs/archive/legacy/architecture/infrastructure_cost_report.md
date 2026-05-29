# Infrastructure Cost Estimation Report

**Date:** May 29, 2026
**Target Architecture:** Decoupled 10K-User Topology (AWS vs. Alternative Cloud)

## Monthly Cost Projections (Estimated)

We estimate costs across three tiers of concurrent load. 

### 1. 1,000 Concurrent Users (Baseline)
At this scale, a single Monolith and basic managed DB is sufficient.
*   **AWS:** ~$450/mo (ALB, 2x ECS Fargate tasks, `db.t4g.medium` RDS, small ElastiCache).
*   **DigitalOcean/Hetzner:** ~$150/mo (Managed DB, 2x Droplets, Managed Redis).

### 2. 5,000 Concurrent Users (Mid-Tier)
At this scale, Realtime (Centrifugo) must be extracted and Read-Replicas introduced.
*   **AWS:** ~$1,200/mo 
    *   Compute: 6x API nodes, 3x Centrifugo nodes, 2x Worker nodes (~$400).
    *   Database: `db.r7g.large` Primary + 1 Replica (~$500).
    *   Redis: 2x ElastiCache nodes (Cache + Queue) (~$200).
    *   Data Transfer/ALB: ~$100.
*   **DigitalOcean:** ~$600/mo (Larger Droplets, Managed DB Cluster).

### 3. 10,000 Concurrent Users (Scale Target)
At 10,000 concurrent, high-availability and extreme memory buffering are required.
*   **AWS:** ~$2,800 - $3,500/mo
    *   Compute: 12x API nodes, 5x Centrifugo nodes, 4x Worker nodes (~$1,200).
    *   Database: `db.r7g.xlarge` Primary + 2x Replicas (~$1,200).
    *   Redis: 2x High-memory ElastiCache clusters (~$400).
    *   PgBouncer instances (EC2): ~$100.
    *   Data Transfer (CloudFront/S3): ~$300+.
*   **Hetzner (Bare Metal):** ~$800/mo. (Requires hiring a dedicated DevOps engineer to manage Kubernetes, effectively erasing the cost savings).

## Recommendation

**Launch on AWS.**
While Hetzner or DigitalOcean offer massive cost savings on raw compute, Ranko is an enterprise educational platform that relies on zero-downtime database failovers and strict VPC security for payment processing. 

At 10,000 concurrent users, the operational cost of manually managing PostgreSQL replication, Redis high-availability, and DDoS protection on bare-metal significantly outweighs the $3,500/mo AWS bill. AWS provides managed RDS failovers, ElastiCache, and ALB autoscaling out of the box, freeing the engineering team to focus on the product.
