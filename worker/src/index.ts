import { betterAuth } from "better-auth";

interface Env {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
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

    if (url.pathname === "/api/worldclock/favorites") {
      try {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session?.user) {
          return Response.json({ error: "Authentication required." }, { status: 401 });
        }

        if (request.method === "GET") {
          const row = await env.DB.prepare(
            "SELECT favorites_json, selected_json FROM world_clock_preferences WHERE user_id = ?"
          ).bind(session.user.id).first<{ favorites_json: string }>();
          let favorites: string[] = [];
          try {
            const parsed: unknown = row ? JSON.parse(row.favorites_json) : [];
            if (Array.isArray(parsed)) {
              favorites = parsed.filter((item): item is string => typeof item === "string");
            }
          } catch {
            favorites = [];
          }
          let selected: string[] = ["DEL", "LHR"];
          try {
            const parsedSelected: unknown = row ? JSON.parse(row.selected_json) : selected;
            if (Array.isArray(parsedSelected)) {
              selected = parsedSelected.filter((item): item is string => typeof item === "string");
            }
          } catch {
            selected = ["DEL", "LHR"];
          }
          return Response.json({ favorites, selected });
        }

        if (request.method === "PUT") {
          let body: { favorites?: unknown; selected?: unknown };
          try {
            body = await request.json() as { favorites?: unknown };
          } catch {
            return Response.json({ error: "Invalid JSON body." }, { status: 400 });
          }

          if (!Array.isArray(body.favorites) || body.favorites.length > 300 ||
            !body.favorites.every((item) => typeof item === "string" && /^[A-Z0-9]{3,4}$/.test(item))) {
            return Response.json({ error: "Favorites must be an array of valid city codes." }, { status: 400 });
          }

          if (!Array.isArray(body.selected) || body.selected.length > 100 ||
            !body.selected.every((item) => typeof item === "string" && /^[A-Z0-9]{3,4}$/.test(item))) {
            return Response.json({ error: "Selected cities must be an array of valid city codes." }, { status: 400 });
          }

          const favorites = [...new Set(body.favorites as string[])];
          const selected = [...new Set(body.selected as string[])];
          await env.DB.prepare(
            "INSERT INTO world_clock_preferences (user_id, favorites_json, selected_json, updated_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO UPDATE SET favorites_json = excluded.favorites_json, selected_json = excluded.selected_json, updated_at = CURRENT_TIMESTAMP"
          ).bind(session.user.id, JSON.stringify(favorites), JSON.stringify(selected)).run();
          return Response.json({ ok: true, favorites, selected });
        }

        return Response.json(
          { error: "Method not allowed." },
          { status: 405, headers: { Allow: "GET, PUT" } },
        );
      } catch (error) {
        console.error("World Clock favourites API failed:", error);
        return Response.json(
          { error: "World Clock sync failed. Check Worker logs for the underlying cause." },
          { status: 500 },
        );
      }
    }

    return auth.handler(request);
  },
} satisfies ExportedHandler<Env>;
