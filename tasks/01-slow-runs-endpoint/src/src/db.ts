import { Pool } from "pg";

const connectionString =
  process.env.DATABASE_URL ?? "postgres://app:app@localhost:5433/flowpulse";

export const pool = new Pool({
  connectionString,
  max: 15,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});
