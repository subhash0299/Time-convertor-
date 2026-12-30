import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

interface Env {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  MIGRATION_TOKEN?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({
        ok: true,
        service: "timeshift-api",
        database: Boolean(env.DB),
      });
    }

    const auth = betterAuth({
      database: env.DB,
      secret: env.BETTER_AUTH_SECRET,
      baseURL: env.BETTER_AUTH_URL || "https://timeshift-api.mailforge.workers.dev",
      trustedOrigins: [
        "https://time-convertor-ten.vercel.app",
        "http://localhost:5173",
      ],
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        revokeSessionsOnPasswordReset: true,
      },
      advanced: {
        ipAddress: {
          ipAddressHeaders: ["cf-connecting-ip"],
        },
      },
    });

    // One-time, token-protected setup route for creating Better Auth tables in D1.
    if (url.pathname === "/internal/migrate" && request.method === "POST") {
      if (!env.MIGRATION_TOKEN) {
        return Response.json({ error: "Migration token is not configured." }, { status: 503 });
      }

      const suppliedToken = request.headers.get("authorization");
      if (suppliedToken !== `Bearer ${env.MIGRATION_TOKEN}`) {
        return Response.json({ error: "Unauthorized" }, { status: 401 });
      }

      try {
        const { runMigrations } = await getMigrations(auth.options);
        await runMigrations();
        return Response.json({ ok: true, message: "Better Auth D1 migrations completed." });
      } catch (error) {
        return Response.json(
          { error: error instanceof Error ? error.message : "Migration failed." },
          { status: 500 },
        );
      }
    }

    return auth.handler(request);
  },
} satisfies ExportedHandler<Env>;
