# Hints — `01-slow-runs-endpoint`

> Try solving the task using `k6` and `EXPLAIN (ANALYZE, BUFFERS)` before opening any hints.
> Only open **one level at a time**, or ask your AI mentor for Hint 1 / Hint 2 / Hint 3 when stuck.

---

<details>
<summary><strong>Hint 1 — Where to look</strong></summary>

Check what PostgreSQL is actually doing when `GET /api/workspaces/:workspaceId/runs?status=failed&limit=25` executes.

1. Look at the SQL query inside `src/src/server.ts`.
2. Connect to Postgres (`make psql`), inspect the table schema and indexes (`\d workflow_runs`), and run `EXPLAIN (ANALYZE, BUFFERS)` on that exact query with sample parameters (e.g., `workspace_id = 42`, `status = 'failed'`).

</details>

---

<details>
<summary><strong>Hint 2 — What to look for</strong></summary>

In the `EXPLAIN (ANALYZE, BUFFERS)` output, look at:
1. The **scan node** (`Seq Scan` vs `Index Scan`): how many rows and shared buffer blocks is PostgreSQL reading just to return 25 rows?
2. The **Sort node** (`Sort Method: top-N heapsort`): why is PostgreSQL sorting rows at query time?
3. Think about how the `WHERE` predicates (`workspace_id = $1 AND status = $2`) and `ORDER BY created_at DESC` interact with indexes in PostgreSQL.

</details>

---

<details>
<summary><strong>Hint 3 — Near-solution</strong></summary>

The `workflow_runs` table only has a primary key index on `id`. Adding a B-tree **composite index** tailored to the equality filters and sort order allows PostgreSQL to jump straight to the matching rows in descending timestamp order and stop after 25 rows:

* Put **equality columns first** (`workspace_id`, `status`) and the **sort column last** (`created_at DESC`).
* Compare the query plan of a single-column index `(workspace_id)` vs the composite index `(workspace_id, status, created_at DESC)` using `EXPLAIN (ANALYZE, BUFFERS)`.
* Also persist the index in `db/init.sql` (and note how you would roll it out safely without table locks in production).

</details>
