TRUNCATE TABLE workflow_runs RESTART IDENTITY;

INSERT INTO workflow_runs (
  workspace_id,
  workflow_id,
  status,
  trigger_type,
  duration_ms,
  error_message,
  created_at
)
SELECT
  ((gs - 1) % 200) + 1 AS workspace_id,
  ((gs - 1) % 2000) + 1 AS workflow_id,
  CASE
    WHEN (((((gs - 1) / 200) * 7) + (gs - 1)) % 20) BETWEEN 0 AND 13 THEN 'succeeded'
    WHEN (((((gs - 1) / 200) * 7) + (gs - 1)) % 20) BETWEEN 14 AND 16 THEN 'failed'
    WHEN (((((gs - 1) / 200) * 7) + (gs - 1)) % 20) BETWEEN 17 AND 18 THEN 'cancelled'
    ELSE 'running'
  END AS status,
  CASE ((((gs - 1) / 200) + gs) % 3)
    WHEN 0 THEN 'webhook'
    WHEN 1 THEN 'schedule'
    ELSE 'manual'
  END AS trigger_type,
  50 + ((gs * 97) % 12000) AS duration_ms,
  CASE
    WHEN (((((gs - 1) / 200) * 7) + (gs - 1)) % 20) BETWEEN 14 AND 16 THEN 'Upstream webhook timeout after 10000ms (status 504)'
    ELSE NULL
  END AS error_message,
  NOW() - ((gs::numeric / 1000000.0) * INTERVAL '90 days') AS created_at
FROM generate_series(1::bigint, 1000000::bigint) AS gs;

VACUUM ANALYZE workflow_runs;

SELECT COUNT(*) AS total_rows FROM workflow_runs;
