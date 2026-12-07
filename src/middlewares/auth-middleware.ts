import { createMiddleware } from "hono/factory";
import { auth } from "../lib/auth.js";

export const authMiddleware = createMiddleware(async (c, next) => {
  if (c.req.path.startsWith("/api/auth/")) {
    return next();
  }
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  });

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("user", session.user);
  c.set("session", session.session);
  await next();
});
