# Task 01 — Slow Workflow Runs Endpoint

## Scenario

You just inherited **FlowPulse**, a workflow automation backend (Node.js + TypeScript + Express + PostgreSQL). Everything worked smoothly during local development with a few hundred test rows.

Now that production customers have accumulated **1,000,000 workflow runs** across 200 workspaces, users opening the "Failed Runs" tab in the dashboard (`GET /api/workspaces/:workspaceId/runs?status=failed&limit=25`) are complaining that the page stalls for seconds.

---

## Symptom (What You Observe)

When seeded with 1,000,000 rows (`docker-compose.yml` runs Postgres at `1.0` CPU / `512m` RAM and the API at `1.0` CPU / `256m` RAM) and tested under **20 concurrent virtual users**:

* **p50 (`med`) latency:** `~3.54s`
* **p95 latency:** `~6.10s`
* **p99 latency:** `~8.26s`
* **Throughput:** `~5.1 req/s`
* **HTTP error rate:** `0%` (everything succeeds — it is just severely slow)

*(Your exact numbers will vary slightly based on your CPU, thermals, and background load.)*

---

## Tools You Will Use

1. **k6** (containerized via Docker Compose — zero host install required) — for reproducible load testing and percentile benchmarking.
2. **PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)`** — for inspecting query execution and buffer behavior inside PostgreSQL.

---

## Watch First (Learn the Tools)

Before touching any code, watch these videos (also tracked in [`../../RESOURCES.md`](../../RESOURCES.md)):

* **k6:**
  * *Basics of load testing with k6 and Grafana in 20 minutes* — **k6** (`https://www.youtube.com/watch?v=gvounvDSDGg`)
  * *Grafana k6 Tutorial for Beginners: Your First Load Test* — **Dmitry Lambert** (`https://www.youtube.com/watch?v=B-nelaotYeE`)
* **PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)`:**
  * *Postgres Explain Explained - How Databases Prepare Optimal Query Plans to Execute SQL* — **Hussein Nasser** (`https://www.youtube.com/watch?v=P7EUFtjeAmI`)

---

## Benchmarking Rules for This Task

1. **Warm up first, measure second:** Cold runs hit empty caches and un-tiered JIT paths. `make bench` automatically executes a **5-second warm-up** (discarding those numbers) before running the **20-second measured test**.
2. **Run 3 trials:** Laptop benchmarks suffer from background noise and thermal variance. Run `make bench` **3 times** for your baseline and **3 times** after your fix, and record all runs in [`NOTES.md`](NOTES.md).
3. **Track percentiles, not just `avg`:** Always record `p50` (`med`), `p95`, `p99`, and `http_reqs` (RPS).

---

## Quick Start

From inside `tasks/01-slow-runs-endpoint/`:

```bash
# 1. Build and start Postgres + API containers
make up

# 2. Seed 1,000,000 realistic workflow_runs rows (~5 seconds)
make seed

# 3. Verify the endpoint responds
curl -s "http://localhost:3001/api/workspaces/1/runs?status=failed&limit=5"

# 4. Take your BASELINE benchmark (run 3 times and log in NOTES.md)
make bench
```

Other helpful commands:

```bash
make psql   # Open an interactive psql shell inside the Postgres container
make logs   # Tail API & Postgres logs
make down   # Stop containers and remove the database volume
```

---

## Investigation Workflow

1. **Measure the baseline first** (`make bench` × 3) and record the numbers in [`NOTES.md`](NOTES.md).
2. **Investigate independently** using `k6`, the codebase, and `EXPLAIN (ANALYZE, BUFFERS)` via `make psql` to diagnose why the endpoint is slow.
3. **Design and implement your own fix**, making sure any changes are saved in the task directory so a fresh `make down && make up && make seed` retains them.
4. **Re-benchmark** (`make bench` × 3) and capture your before/after tool outputs and summary in [`NOTES.md`](NOTES.md).
5. **Report back** with your diagnosis, your fix, and your before → after numbers for review!

> **Rules:**
> * Do **not** open `SOLUTION.md` until you have solved the task and reviewed your solution.
> * Only open [`HINTS.md`](HINTS.md) one level at a time (or ask for Hint 1 / Hint 2 / Hint 3) if you get stuck.

---

## Success Criteria

* [ ] Baseline (3 trials) and After (3 trials) recorded in `NOTES.md`
* [ ] `p95` latency under 20 VUs drops below **50 ms** with `0%` errors
* [ ] Throughput improves significantly (`100+ req/s`)
* [ ] Fix is persisted in the task directory (survives `make down && make up && make seed`)
* [ ] Before → After tool findings and estimated infrastructure/cost impact documented in `NOTES.md`
