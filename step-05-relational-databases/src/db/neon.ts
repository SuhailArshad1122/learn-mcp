import { Client } from "pg";

/**
 * Runs a callback with a request-scoped node-postgres Client connected to Neon.
 * Attaches an error listener so dropped connections are logged instead of
 * crashing the Worker with an unhandled error event.
 */
export async function withNeonClient<T>(
  connectionString: string,
  fn: (client: Client) => Promise<T>
): Promise<T> {
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  const client = new Client({ connectionString });
  client.on("error", (err) => {
    console.error("Neon pg client error:", err);
  });

  await client.connect();
  try {
    return await fn(client);
  } finally {
    await client.end().catch((err) => {
      console.error("Neon pg client close error:", err);
    });
  }
}
