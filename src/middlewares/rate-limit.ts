import { createMiddleware } from "hono/factory";

type RateLimitOptions = {
  max: number; // Максимум запросов
  windowMs: number; // Окно времени в мс
  message?: string;
};

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export const rateLimit = (options: RateLimitOptions) => {
  return createMiddleware(async (c, next) => {
    const ip =
      c.req.header("x-forwarded-for") ||
      c.req.header("cf-connecting-ip") ||
      "unknown";
    const key = `${c.req.path}:${ip}`;
    const now = Date.now();

    const record = rateLimitStore.get(key);

    if (!record || now > record.resetAt) {
      // Новый окно
      rateLimitStore.set(key, { count: 1, resetAt: now + options.windowMs });
    } else if (record.count >= options.max) {
      // Лимит превышен
      return c.json(
        { error: options.message || "Too many requests" },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((record.resetAt - now) / 1000)),
          },
        },
      );
    } else {
      // Инкремент
      record.count++;
    }

    // Очистка старых записей (раз в 100 запросов)
    if (Math.random() < 0.01) {
      for (const [k, v] of rateLimitStore.entries()) {
        if (now > v.resetAt) rateLimitStore.delete(k);
      }
    }

    await next();
  });
};
