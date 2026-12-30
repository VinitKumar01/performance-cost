> [!CAUTION]
> **DO NOT OPEN THIS FILE UNTIL YOU HAVE COMPLETED THE TASK AND REPORTED YOUR RESULTS.**

# Solution — `01-slow-runs-endpoint`

## 1. Root Cause

In `db/init.sql`, `workflow_runs` was created with only the default primary key index on `(id)`:

```sql
CREATE TABLE IF NOT EXISTS workflow_runs (
  id BIGSERIAL PRIMARY KEY,
  ...
);
```

Meanwhile, `GET /api/workspaces/:workspaceId/runs` executes:

```sql
SELECT id, workspace_id, workflow_id, status, trigger_type, duration_ms, error_message, created_at
FROM workflow_runs
WHERE workspace_id = $1 AND status = $2
ORDER BY created_at DESC
LIMIT $3 OFFSET $4
```

Without a matching secondary index, PostgreSQL must scan **all 1,000,000 rows** (`101 MB` relation) on every request, discard ~99.9% of them, and run a `top-N heapsort` to find the newest 25 rows.

### Baseline `EXPLAIN (ANALYZE, BUFFERS)` (Observed)

```text
 Limit  (cost=17475.83..17478.75 rows=25 width=96) (actual time=182.240..188.899 rows=25 loops=1)
   Buffers: shared hit=10291
   ->  Gather Merge  (cost=17475.83..17548.63 rows=624 width=96) (actual time=182.236..188.889 rows=25 loops=1)
         Workers Planned: 2
         Workers Launched: 2
         Buffers: shared hit=10291
         ->  Sort  (cost=16475.80..16476.58 rows=312 width=96) (actual time=173.387..173.391 rows=20 loops=3)
               Sort Key: created_at DESC
               Sort Method: top-N heapsort  Memory: 29kB
               Buffers: shared hit=10291
               Worker 0:  Sort Method: top-N heapsort  Memory: 28kB
               Worker 1:  Sort Method: top-N heapsort  Memory: 28kB
               ->  Parallel Seq Scan on workflow_runs  (cost=0.00..16467.00 rows=312 width=96) (actual time=0.110..172.707 rows=250 loops=3)
                     Filter: ((workspace_id = 42) AND (status = 'failed'::text))
                     Rows Removed by Filter: 333083
                     Buffers: shared hit=10217
 Planning Time: 1.489 ms
 Execution Time: 189.107 ms
```

Key red flags in that plan:
1. **`Parallel Seq Scan on workflow_runs`**: scanning the entire table on every API call.
2. **`Rows Removed by Filter: 333083` per worker (~999,250 discarded across 3 workers)** just to return 25 rows.
3. **`Buffers: shared hit=10291`** (~80 MB of buffer pages touched per request). Under 20 concurrent users on a `1.0` vCPU Postgres container, CPU saturates immediately, queuing requests and driving `p95` latency to `~6.1s` and throughput down to `~5.1 req/s`.

---

## 2. Optimal Fix

Create a **composite B-tree index** ordered **equality columns first, sort column last**:

```sql
CREATE INDEX IF NOT EXISTS idx_workflow_runs_ws_status_created_at
  ON workflow_runs (workspace_id, status, created_at DESC);
```

And if you also want the `status=all` branch in `src/src/server.ts` (which filters only `WHERE workspace_id = $1 ORDER BY created_at DESC`) to avoid scanning all statuses or falling back poorly:
- Notice `(workspace_id, status, created_at DESC)` does **not** preserve `created_at DESC` ordering across multiple `status` values when `status` is omitted!
- So if `status=all` is also queried in production, adding `(workspace_id, created_at DESC)` covers `status=all` cleanly as well. (Don't over-index unused combinations, though—every index adds write amplification and storage cost.)

### Why `(workspace_id, status, created_at DESC)` Beats Single-Column `(workspace_id)`

* **Single-column `(workspace_id)`**: narrows 1,000,000 rows down to ~5,000 rows for that workspace, then still has to fetch heap pages for all 5,000 rows, filter `status = 'failed'`, and `Sort` them by `created_at DESC`. If a heavy tenant later grows to 500,000 runs, `(workspace_id)` alone gets slow again.
* **Composite `(workspace_id, status, created_at DESC)`**: jumps directly to the exact `(workspace_id, status)` slice, which is *already sorted* by `created_at DESC` in the B-tree leaf pages. PostgreSQL reads just the first **25** matching index entries (`Limit` -> `Index Scan`) and stops immediately—zero `Sort` node, O(log N + K) instead of O(N), and only a handful of shared buffers touched regardless of whether the table has 1M or 100M rows.

### Zero-Downtime Production Rollout Note

In a live production database, plain `CREATE INDEX` acquires a `SHARE` lock that **blocks writes (`INSERT`/`UPDATE`/`DELETE`)** for the duration of the build. Always build indexes online in production:

```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workflow_runs_ws_status_created_at
  ON workflow_runs (workspace_id, status, created_at DESC);
```

*(Note: `CREATE INDEX CONCURRENTLY` cannot run inside a `BEGIN ... COMMIT` transaction block.)*

---

## 3. Cost & Capacity Impact

* **Before:** 1 DB vCPU maxed out at **~5 req/s** (`p95 = 6.1s`). Supporting even **100 req/s** via vertical scaling or read replicas without fixing the index would require scaling up by ~20x (paying hundreds to thousands of $/month for extra DB compute + IOPS).
* **After:** Eliminating the 10,291-buffer scan per query drops DB CPU and buffer I/O per query by orders of magnitude, letting the exact same `1 vCPU / 512 MB` Postgres container handle orders of magnitude higher concurrency with sub-10ms DB query times.
