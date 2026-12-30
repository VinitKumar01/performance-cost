# Notes & Benchmarks — `01-slow-runs-endpoint`

## Environment & Noise Check
* **Date:**
* **Background processes closed?:** (Yes / No)
* **Warm-up performed before every trial?:** (Yes / No — `make bench` runs a 5s warm-up automatically)

---

## 1. Baseline Measurements (Before Fix)

Record 3 consecutive measured runs (`make bench`) to verify consistency:

| Trial | p50 (`med`) | p95 | p99 | Throughput (RPS) | Error / Failed Check % |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Run 1 | | | | | |
| Run 2 | | | | | |
| Run 3 | | | | | |
| **Median of 3** | | | | | |

---

## 2. Investigation Findings

Paste the profiler / tool output (`EXPLAIN (ANALYZE, BUFFERS)`) you captured before fixing:

```text
-- Paste output here
```

**Root Cause (in your own words):**
* 

---

## 3. Fix Applied

Describe what you changed and why:
* 

---

## 4. After Measurements (After Fix)

Paste the profiler / tool output (`EXPLAIN (ANALYZE, BUFFERS)`) after your fix:

```text
-- Paste output here
```

Record 3 consecutive measured runs (`make bench`) after fixing:

| Trial | p50 (`med`) | p95 | p99 | Throughput (RPS) | Error / Failed Check % |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Run 1 | | | | | |
| Run 2 | | | | | |
| Run 3 | | | | | |
| **Median of 3** | | | | | |

---

## 5. Before → After Summary & Cost Impact

* **p50:** `___ ms` → `___ ms` (`___%` faster)
* **p95:** `___ ms` → `___ ms` (`___%` faster)
* **p99:** `___ ms` → `___ ms` (`___%` faster)
* **Throughput:** `___ req/s` → `___ req/s` (`___x` higher)
* **Key Tool Metric(s) Before → After:**
* **Estimated Cost / Capacity Impact:**
  *(Quantify how much load the fixed system handles on the same resources and what scaling cost it avoids.)*
