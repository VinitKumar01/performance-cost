import express, { Request, Response } from "express";
import { pool } from "./db";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

const VALID_STATUSES = new Set([
  "succeeded",
  "failed",
  "running",
  "cancelled",
  "all",
]);

app.get("/health", async (_req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true });
  } catch (err) {
    console.error("Health check failed:", err);
    res.status(503).json({ ok: false });
  }
});

app.get(
  "/api/workspaces/:workspaceId/runs",
  async (req: Request, res: Response) => {
    const workspaceId = Number(req.params.workspaceId);
    if (!Number.isInteger(workspaceId) || workspaceId < 1) {
      res.status(400).json({ error: "Invalid workspaceId" });
      return;
    }

    const rawStatus =
      typeof req.query.status === "string" ? req.query.status : "failed";
    if (!VALID_STATUSES.has(rawStatus)) {
      res.status(400).json({ error: "Invalid status filter" });
      return;
    }

    const rawLimit = Number(req.query.limit ?? 25);
    const limit = Number.isFinite(rawLimit)
      ? Math.min(Math.max(Math.trunc(rawLimit), 1), 100)
      : 25;

    const rawOffset = Number(req.query.offset ?? 0);
    const offset = Number.isFinite(rawOffset)
      ? Math.max(Math.trunc(rawOffset), 0)
      : 0;

    try {
      const result =
        rawStatus === "all"
          ? await pool.query(
              `SELECT id, workspace_id, workflow_id, status, trigger_type, duration_ms, error_message, created_at
               FROM workflow_runs
               WHERE workspace_id = $1
               ORDER BY created_at DESC
               LIMIT $2 OFFSET $3`,
              [workspaceId, limit, offset]
            )
          : await pool.query(
              `SELECT id, workspace_id, workflow_id, status, trigger_type, duration_ms, error_message, created_at
               FROM workflow_runs
               WHERE workspace_id = $1 AND status = $2
               ORDER BY created_at DESC
               LIMIT $3 OFFSET $4`,
              [workspaceId, rawStatus, limit, offset]
            );

      res.json({
        workspaceId,
        status: rawStatus,
        count: result.rows.length,
        runs: result.rows,
      });
    } catch (err) {
      console.error("Failed to fetch workflow runs:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

const server = app.listen(PORT, () => {
  console.log(`FlowPulse API listening on port ${PORT}`);
});

async function shutdown() {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
