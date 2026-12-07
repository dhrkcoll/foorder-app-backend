import { prisma } from "../../prisma/prisma-client.js";
import type { Context, Next } from "hono";

function prismaMiddleware(c: Context, next: Next) {
  if (!c.get("prisma")) {
    c.set("prisma", prisma);
  }
  return next();
}

export default prismaMiddleware;
