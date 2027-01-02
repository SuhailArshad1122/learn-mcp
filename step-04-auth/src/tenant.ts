import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import type { JWTPayload } from "jose";
import * as schema from "./db/auth-schema.ts";

export interface CallerContext {
  userId: string;
  orgId: string;
  role: string;
}

/**
 * Resolves the caller's userId and orgId from verified JWT claims and looks up
 * their current membership role in D1 on every request.
 */
export async function resolveCallerContext(
  dbBinding: D1Database,
  claims: JWTPayload
): Promise<CallerContext | null> {
  const userId = typeof claims.sub === "string" ? claims.sub : "";
  const orgId = typeof claims.org_id === "string" ? claims.org_id : "";
  if (!userId || !orgId) {
    return null;
  }

  const db = drizzle(dbBinding, { schema });
  const rows = await db
    .select({ role: schema.member.role })
    .from(schema.member)
    .where(
      and(
        eq(schema.member.userId, userId),
        eq(schema.member.organizationId, orgId)
      )
    )
    .limit(1);

  if (!rows[0]) {
    return null;
  }

  return {
    userId,
    orgId,
    role: rows[0].role,
  };
}
