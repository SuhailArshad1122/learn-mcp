import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Client } from "pg";

function loadDevVarsIfNeeded() {
  if (process.env.DATABASE_URL) return;
  const devVarsPath = resolve(process.cwd(), ".dev.vars");
  if (!existsSync(devVarsPath)) return;

  const lines = readFileSync(devVarsPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

export async function runMigrations(
  connectionString: string,
  migrationsDir = resolve(process.cwd(), "db", "migrations")
): Promise<string[]> {
  if (!existsSync(migrationsDir)) {
    console.log(`No migrations directory at ${migrationsDir}; skipping.`);
    return [];
  }

  const files = readdirSync(migrationsDir)
    .filter((f) => /^\d+.*\.sql$/i.test(f))
    .sort((a, b) => a.localeCompare(b));

  if (files.length === 0) {
    console.log("No numbered .sql migration files found in db/migrations/.");
    return [];
  }

  const client = new Client({ connectionString });
  client.on("error", (err) => {
    console.error("Migration pg client error:", err);
  });

  await client.connect();
  const appliedNow: string[] = [];

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    const existing = await client.query<{ filename: string }>(
      "SELECT filename FROM schema_migrations"
    );
    const alreadyApplied = new Set(existing.rows.map((r) => r.filename));

    for (const file of files) {
      if (alreadyApplied.has(file)) {
        console.log(`skip  ${file} (already applied)`);
        continue;
      }

      const sql = readFileSync(join(migrationsDir, file), "utf8");
      console.log(`apply ${file} ...`);
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [file]
        );
        await client.query("COMMIT");
        appliedNow.push(file);
        console.log(`done  ${file}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
    }
  } finally {
    await client.end().catch((err) => {
      console.error("Migration pg client close error:", err);
    });
  }

  return appliedNow;
}

const isMain =
  process.argv[1] && resolve(process.argv[1]) === resolve("scripts", "migrate.ts");

if (isMain) {
  loadDevVarsIfNeeded();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      "Missing DATABASE_URL. Set it in .dev.vars or pass DATABASE_URL=... in the environment."
    );
    process.exit(1);
  }
  runMigrations(databaseUrl)
    .then((applied) => {
      console.log(`Migrations complete (${applied.length} newly applied).`);
    })
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}
