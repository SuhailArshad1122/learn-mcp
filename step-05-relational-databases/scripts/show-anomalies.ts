import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "pg";

function loadDevVarsIfNeeded() {
  if (process.env.DATABASE_URL) return;
  const devVarsPath = resolve(process.cwd(), ".dev.vars");
  if (!existsSync(devVarsPath)) return;
  for (const line of readFileSync(devVarsPath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim();
    if (!(k in process.env)) process.env[k] = v;
  }
}

async function main() {
  loadDevVarsIfNeeded();
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("Missing DATABASE_URL in .dev.vars or environment.");
    process.exit(1);
  }

  const client = new Client({ connectionString: databaseUrl });
  client.on("error", (err) => console.error("pg error:", err));
  await client.connect();

  try {
    console.log("\n=== 1. UPDATE ANOMALY (same customer has two cities) ===");
    const updateAnomaly = await client.query(`
      SELECT customer_id, customer_name, ARRAY_AGG(DISTINCT customer_city) AS cities, COUNT(*) AS rows
      FROM staging.flat_sales
      GROUP BY customer_id, customer_name
      HAVING COUNT(DISTINCT customer_city) > 1;
    `);
    console.table(updateAnomaly.rows);

    console.log("\n=== 2. NON-1NF CELLS (multiple products in one cell) ===");
    const multiProduct = await client.query(`
      SELECT row_id, order_id, product_name, unit_price, quantity
      FROM staging.flat_sales
      WHERE product_name LIKE '%,%';
    `);
    console.table(multiProduct.rows);

    console.log("\n=== 3. INSERT ANOMALY (cannot add a new product without an order) ===");
    const insertCheck = await client.query(`
      SELECT column_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'staging' AND table_name = 'flat_sales'
      ORDER BY ordinal_position;
    `);
    console.table(insertCheck.rows);

    console.log("\n=== 4. DELETE ANOMALY (deleting ORD-1007 removes the only record of Multan? No, deleting ORD-1010 removes Faisalabad's only customer & Webcam HD? Let's check single-row products) ===");
    const deleteAnomaly = await client.query(`
      SELECT product_name, COUNT(*) AS order_line_count
      FROM staging.flat_sales
      GROUP BY product_name
      HAVING COUNT(*) = 1;
    `);
    console.table(deleteAnomaly.rows);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
