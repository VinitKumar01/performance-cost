> **RULE:** Keep only **one** task `in progress` at a time. Update `Status` and `Before → After benchmark` whenever a task changes state. Task names describe symptoms/domains only — diagnosing the root cause is always your job.

# Performance Engineering & Cost Optimization Roadmap

**Statuses:** `pending` | `in progress` | `completed`

| # | Task name | Area | Tools | Level | Status | Before → After benchmark |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | [01-slow-runs-endpoint](tasks/01-slow-runs-endpoint/README.md) | Backend + Database | `k6`, `EXPLAIN (ANALYZE, BUFFERS)` | Beginner | `in progress` | — |
| 02 | `02-slow-order-feed` | Backend + Database | `k6`, `pg_stat_statements` | Beginner | `pending` | — |
| 03 | `03-heavy-service-image` | Containers + Build Cost | `docker history`, `dive`, `hyperfine` | Beginner | `pending` | — |
| 04 | `04-stalling-api-under-load` | Node.js Backend | `k6`, `0x` / `node --prof` | Beginner-Int | `pending` | — |
| 05 | `05-sluggish-admin-search` | Database | `EXPLAIN (ANALYZE, BUFFERS)`, `k6` | Intermediate | `pending` | — |
| 06 | `06-failing-traffic-bursts` | Backend + Database | `k6`, `pg_stat_activity`, `docker stats` | Intermediate | `pending` | — |
| 07 | `07-climbing-service-memory` | Node.js Runtime | Chrome DevTools Heap Snapshot, `k6` | Intermediate | `pending` | — |
| 08 | `08-spiking-db-and-egress` | Caching + API Cost | `k6`, `redis-cli`, `curl` | Intermediate | `pending` | — |
| 09 | `09-heavy-go-worker` | Go Backend | Go `pprof`, `go test -bench`, `k6` | Intermediate | `pending` | — |
| 10 | `10-laggy-dashboard-ui` | Frontend Runtime (React) | React DevTools Profiler, Chrome Performance | Intermediate | `pending` | — |
| 11 | `11-slow-first-load-site` | Frontend Delivery (Next.js) | Lighthouse CLI, Bundle Analyzer, Chrome DevTools | Intermediate | `pending` | — |
| 12 | `12-stalled-checkout-writes` | Database Concurrency | `pg_locks`, `pg_stat_activity`, `k6` | Int-Advanced | `pending` | — |
| 13 | `13-degrading-db-throughput` | Database Internals & Storage Cost | `EXPLAIN (ANALYZE, BUFFERS)`, `pg_stat_user_tables`, `docker stats` | Advanced | `pending` | — |
| 14 | `14-unstable-cluster-service` | Kubernetes Sizing & Cost (`kind`) | `kubectl top`, container stats, `k6` | Advanced | `pending` | — |
| 15 | `15-slow-ci-pipeline` | CI/CD Speed & Runner Cost (`act`) | `act`, `hyperfine`, `docker history` | Advanced | `pending` | — |
| 16 | `16-high-infra-burn-service` | FinOps: Compute, I/O & Egress | `docker stats`, disk/log inspection, `k6` | Advanced | `pending` | — |
| 17 | `17-capstone-slow-checkout` | Capstone 1: Node + Postgres + Redis | All learned tools (self-selected) | Advanced | `pending` | — |
| 18 | `18-capstone-workflow-platform` | Capstone 2: Go + Postgres + K8s Audit | All learned tools (self-selected) | Advanced | `pending` | — |
