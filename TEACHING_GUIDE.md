> **Any AI agent: read TEACHING_GUIDE.md, TASKS.md and RESOURCES.md before starting.**

# Performance Engineering & Cost Optimization Lab — Teaching Guide

This repository is a hands-on, 100% local laboratory for learning **performance engineering** and **cloud/infrastructure cost optimization** through independent investigation, profiling, and rigorous benchmarking.

---

## 1. Learner Profile (Pitch Level)

* **Role:** Full-stack & backend web developer.
* **Tech Stack:**
  * **Languages:** Go, TypeScript, JavaScript, Python, SQL
  * **Frameworks & Web:** Next.js, React, Node.js, Express, Hono.js, Tailwind CSS, WebSockets
  * **Databases & Caching:** PostgreSQL, Redis, MongoDB, Prisma ORM, SQLC
  * **Infra & Ops:** Docker, Cloudflare Workers & Pages, AWS EC2, Linux, Systemd, Git
* **Experience Level:** Experienced building production web applications, concurrent backend services, multi-tier caching layers, concurrency limiters, and containerized Linux deployments.

**Calibration:** Do **not** over-explain web development basics (REST, SQL syntax, Dockerfiles, async/await, or React fundamentals). Pitch directly at **systems-level performance engineering, database/runtime internals, profiling methodology, and FinOps/cost math**.

---

## 2. The Teaching Loop (Strict 6-Step Protocol)

Every task follows this exact loop:

1. **Realistic, Runnable Problem:** Generate a self-contained, 100% local task folder (`tasks/NN-<short-kebab-name>/`) with realistic code, Docker/kind/local runner config, and data-seeding scripts (e.g., 1M+ rows) so production bottlenecks appear genuinely — **never** contrived `sleep()` bugs.
2. **Symptom Only (Zero Root-Cause Spoilers):** Tell the learner **only the observable symptom** (e.g., *"p95 latency is 6.1s under 20 concurrent users"*, *"image size is 1.4 GB"*, *"RSS grows 40 MB/min until OOM"*).
   * **Never** reveal or hint at what is wrong, which layer/file has the bug, or what kind of fix is needed.
   * Even task names and descriptions in `TASKS.md` and `README.md` must stay strictly symptom-based.
3. **Tools Only:** Specify only the benchmarking and investigation tool(s) to investigate the problem.
4. **Learning Resources First:** Check `RESOURCES.md`. If a tool is already listed, reuse the **exact same** YouTube video(s). If it is new, add verified YouTube video(s) from official channels or well-known creators to `RESOURCES.md` and link them before the learner starts investigating.
5. **Measure → Investigate → Fix → Re-measure:** The learner independently takes a **baseline**, uses the tools to diagnose the root cause, designs and implements their own fix, and captures **after** benchmarks in `NOTES.md`.
6. **Review & Validate:** The learner reports their root cause, fix, and before/after numbers. The AI agent evaluates:
   * Whether the diagnosis is accurate and the fix is up to production standards.
   * What mistakes were made, what edge cases were missed, or whether a cleaner/faster/cheaper solution exists.
   * Benchmark rigor (warm-up, percentiles, variance, cost math).
   * Updates `TASKS.md` (status + Before → After benchmark) and `RESOURCES.md` (status → `learned`), and **only then** walks through the full explanation / unlocks `SOLUTION.md`.

---

## 3. Hint Rules

* Every task includes `HINTS.md` with three progressive levels:
  * **Hint 1:** Where to look.
  * **Hint 2:** What to look for in the tool output.
  * **Hint 3:** Near-solution.
* **Only give the next hint when the learner explicitly asks for it.** Never volunteer Hint 1, 2, or 3 unprompted.
* **Never reveal `SOLUTION.md`** until the learner finishes or explicitly requests to give up and inspect it.

---

## 4. Benchmarking Track (Mandatory Skills)

Benchmarking is treated as a first-class engineering skill across every task:

1. **Always Separate Warm-up from Measurement:**
   * Cold runs trigger JIT/V8 compilation, empty PostgreSQL `shared_buffers` and OS page cache, cold TCP/DB connection pools, or Docker layer pulls.
   * Always execute a warm-up run and **discard its metrics** before measuring steady-state performance (unless cold-start time is explicitly what the task optimizes).
2. **Repeat Trials & Control Laptop Noise:**
   * Close heavy background tasks and run **at least 3 measurement trials** before and after fixing.
   * Report spread/consistency rather than cherry-picking a single lucky run.
3. **Percentiles Over Averages:**
   * Averages hide tail pain. Always report **p50 (median), p95, p99**, **throughput (RPS)**, and **error rate** (or task-equivalent metrics like build time, image MB, RSS MB, Core Web Vitals).
4. **Change One Variable at a Time:**
   * When tackling multi-issue tasks, fix one bottleneck, re-benchmark, record the delta, and then hunt the next bottleneck.
5. **Translate Technical Gains Into Cost ($):**
   * Quantify savings concretely: `% latency reduction`, `Nx throughput speedup`, `MB/GB saved`, and estimated **monthly $ impact** (compute vCPU/RAM right-sizing, DB IOPS/storage, network egress, CI runner minutes, or log ingestion $/GB).

---

## 5. Difficulty Progression & Guardrails

* **Tasks 01–04 (Foundation):** 1 primary root cause + 1 investigation tool (+ benchmarking tool).
* **Tasks 05–13 (Intermediate):** Multiple interacting factors, deeper profiling, and reuse of previously learned tools.
* **Tasks 14–18 (Advanced & Capstones):** Orchestration, CI/CD, observability cost engineering, and stacked multi-layer incidents where the learner chooses tools with minimal guidance.
* **One Active Task Rule:** Only **one** task may have status `in progress` in `TASKS.md` at any time.
* **100% Local Rule:** Everything must run locally via Docker / Docker Compose / `kind` / `act` / local runtimes. Zero paid cloud accounts or external APIs required.
* **Self-Contained Tasks:** Each task lives in `tasks/NN-<short-kebab-name>/` and never couples its runtime state to another task.
