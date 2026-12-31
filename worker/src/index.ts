import { betterAuth } from "better-auth";

interface Env {
  DB: D1Database;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL?: string;
  MAILEROO_API_KEY: string;
}

async function sendMailerooEmail(env: Env, to: string, subject: string, heading: string, message: string, actionLabel: string, actionUrl: string) {
  if (!env.MAILEROO_API_KEY) {
    throw new Error("MAILEROO_API_KEY is not configured.");
  }

  const htmlEntities: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  };
  const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => htmlEntities[character] ?? character);
  const safeUrl = escapeHtml(actionUrl);
  const html = `<!doctype html><html><body style="margin:0;background:#f3f5f9;font-family:Arial,sans-serif;color:#172033;padding:32px 16px"><div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e5e9f0;border-radius:14px;padding:32px"><p style="margin:0 0 24px;color:#64748b;font-size:12px;font-weight:bold;letter-spacing:2px">TIMESHIFT</p><h1 style="font-size:24px;margin:0 0 16px">${escapeHtml(heading)}</h1><p style="font-size:15px;line-height:1.6;color:#475569">${escapeHtml(message)}</p><p style="margin:28px 0"><a href="${safeUrl}" style="display:inline-block;background:#172b4d;color:#fff;text-decoration:none;padding:13px 20px;border-radius:8px;font-weight:bold">${escapeHtml(actionLabel)}</a></p><p style="font-size:12px;line-height:1.6;color:#64748b">If the button does not work, copy and paste this link into your browser:<br><a href="${safeUrl}" style="color:#315d9b;word-break:break-all">${safeUrl}</a></p><hr style="border:0;border-top:1px solid #e5e9f0;margin:28px 0"><p style="font-size:12px;color:#94a3b8">If you did not request this, you can safely ignore this email.</p></div></body></html>`;
  const plain = `TIMESHIFT\n\n${heading}\n\n${message}\n\n${actionLabel}: ${actionUrl}\n\nIf you did not request this, you can safely ignore this email.`;

  const response = await fetch("https://smtp.maileroo.com/api/v2/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.MAILEROO_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: { address: "noreply@mailforge.maileroo.app", display_name: "TimeShift" },
      to: [{ address: to }],
      subject,
      html,
      plain,
      tracking: false,
      tags: { application: "timeshift", category: "authentication" },
    }),
  });

  const result = await response.json().catch(() => null) as { success?: boolean; message?: string } | null;
  if (!response.ok || result?.success === false) {
    console.error("Maileroo email delivery failed:", response.status, result?.message || "Unknown provider error");
    throw new Error("Unable to send the authentication email.");
  }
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
        requireEmailVerification: true,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, url }) => {
          await sendMailerooEmail(
            env,
            user.email,
            "Reset your TimeShift password",
            "Reset your password",
            "We received a request to reset your TimeShift password. Use the secure link below to choose a new password.",
            "Reset password",
            url,
          );
        },
      },
      user: {
        deleteUser: {
          enabled: true,
          beforeDelete: async (user) => {
            await env.DB.prepare("DELETE FROM world_clock_preferences WHERE user_id = ?").bind(user.id).run();
          },
        },
      },
      emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, url }) => {
          await sendMailerooEmail(
            env,
            user.email,
            "Verify your TimeShift email address",
            "Verify your email address",
            "Thanks for creating a TimeShift account. Confirm your email address to finish setting up your account.",
            "Verify email address",
            url,
          );
        },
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
