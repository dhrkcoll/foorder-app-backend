import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import prismaMiddleware from "./middlewares/prisma-middleware.js";
import { Prisma, PrismaClient } from "./generated/prisma/client.js";
import fs from "fs/promises";
import path from "path";
import router from "./router/index.js";
import mailService from "./services/mail/mail-service.js";
import { rateLimit } from "./middlewares/rate-limit.js";
import { prisma } from "../prisma/prisma-client.js";
import "dotenv/config";
import { auth, type Session, type User } from "./lib/auth.js";
import { authMiddleware } from "./middlewares/auth-middleware.js";

type ContextWithPrismaAndAuth = {
  Variables: {
    prisma: PrismaClient;
    user: User | null;
    session: Session | null;
  };
};
const app = new Hono<ContextWithPrismaAndAuth>();

app.onError((err, c) => {
  console.error("Uncaught error: ", err);
  if (err instanceof Error) {
    return c.json({ error: err.message }, 500);
  }
  return c.json({ error: "Internal Server Error" }, 500);
});
app.on(["GET", "POST"], "/api/auth/*", (c) => {
  return auth.handler(c.req.raw);
});

app.use(
  "*",
  cors({
    origin: "*",
    credentials: true,
  }),
);
// app.use(
//   "*",
//   cors({
//     origin: (origin, c) => {
//       // Разрешаем localhost
//       if (origin === "http://localhost:3000") {
//         return origin;
//       }

//       // Разрешаем любой ngrok домен
//       if (origin && origin.includes("ngrok.io")) {
//         return origin;
//       }

//       // Разрешаем любой cloudflare tunnel домен
//       if (origin && origin.includes("trycloudflare.com")) {
//         return origin;
//       }

//       // Для всех остальных - возвращаем origin (или можно вернуть null для блокировки)
//       return origin || "*";
//     },
//     credentials: true,
//     allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowHeaders: ["Content-Type", "Authorization"],
//     exposeHeaders: ["Content-Length"],
//     maxAge: 600,
//   }),
// );
app.use("*", prismaMiddleware);

// ------------------------------------- address api
app.post("/api/address", async (c) => {
  try {
    const session = await auth.api.getSession({ headers: c.req.raw.headers });

    if (!session) {
      return c.json({ error: "Unauthorized" }, 401);
    }
    const prisma = c.get("prisma");
    const { house, street, cityId, userId } = await c.req.json();
    const address = await prisma.userAddress.create({
      data: {
        house,
        street,
        cityId,
        userId,
      },
    });
    return c.json(address, 200);
  } catch (error) {
    console.error(error);
    return c.json({ error: "Internal server error" }, 500);
  }
});
// ------------------------------------- products api
// app.get("/api/products", async (c) => {
//   try {
//     const prisma = c.get("prisma");
//     const { query } = c.req.query();
//     console.log(query);
//     const pizzaTypes = await prisma.pizzaType.findMany();

//     return c.json(pizzaTypes, 200);
//   } catch (error) {
//     return c.json({ error: "Internal server error" }, 500);
//   }
// });
app.get("/api/products/pizza-type", async (c) => {
  try {
    const prisma = c.get("prisma");
    const pizzaTypes = await prisma.pizzaType.findMany();

    return c.json(pizzaTypes, 200);
  } catch (error) {
    return c.json({ error: "Internal server error" }, 500);
  }
});
app.get("/api/products/image", async (c) => {
  try {
    const prisma = c.get("prisma");

    const images = await prisma.productImage.findMany();
    return c.json(images, 200);
  } catch (error) {
    console.error(error);
  }
});

app.post("/api/products/image", async (c) => {
  try {
    const prisma = c.get("prisma");

    const body = await c.req.parseBody();
    const productId = body["productId"] as string;
    if (!productId) {
      return c.json({ error: "No productId provided" }, 400);
    }
    const image = body["image"] as File | File[];
    if (!image) {
      return c.json({ error: "No image file provided" }, 400);
    }

    const files = Array.isArray(image) ? image : [image];
    const uploadedFiles: string[] = [];
    for (const file of files) {
      if (!(file instanceof File)) {
        return c.json({ error: "Invalid file type" }, 400);
      }
      //validation
      if (!file.type.startsWith("image/")) {
        return c.json({ error: "Only images allowed" }, 400);
      }
      if (file.size > 5 * 1024 * 1024) {
        return c.json({ error: "File size exceeds 5MB" }, 400);
      }

      //name-generated
      const timestamp = Date.now();
      const ext = path.extname(file.name);
      const filename = `product_${timestamp}_${Math.random().toString(36).slice(2)}${ext}`;

      const filePath = path.join("./uploads/products", filename);

      await fs.mkdir(path.dirname(filePath), { recursive: true });

      const buffer = Buffer.from(await file.arrayBuffer());
      await fs.writeFile(filePath, buffer);
      uploadedFiles.push(filename);
    }

    const images = await Promise.all(
      uploadedFiles.map(async (filename) => {
        return await prisma.productImage.createMany({
          data: [
            {
              url: `/uploads/products/${filename}`,
              productId: productId,
            },
          ],
        });
      }),
    );

    return c.json(images, 201);
  } catch (error) {
    console.error(error);
  }
});
// app.post("/api/products/variant", async (c) => {
//   try {
//     const prisma = c.get("prisma");

//     return c.json(images, 201);
//   } catch (error) {
//     console.error(error);
//   }
// });
app.post("/api/products/variant", async (c) => {
  try {
    const prisma = c.get("prisma");

    const {
      productId,
      price,
      sku,
      stock,
      sizeId,
      pizzaTypeId,
      calories,
      fats,
      carbs,
      protein,
    }: {
      productId: string;
      price: number;
      sku?: string;
      stock?: number;
      sizeId?: string;
      pizzaTypeId?: string;
      calories?: number;
      fats?: number;
      carbs?: number;
      protein?: number;
    } = await c.req.json();
    const productVariant = await prisma.productVariant.create({
      data: {
        price,
        sku,
        sizeId,
        pizzaTypeId,
        stock,
        calories,
        carbs,
        fats,
        protein,
        product: {
          connect: { id: productId },
        },
      },
    });
    return c.json(productVariant, 201);
  } catch (error) {
    console.error(error);
  }
});
app.get("/api/products/size", async (c) => {
  try {
    const prisma = c.get("prisma");

    const productSizes = await prisma.productSize.findMany();
    return c.json(productSizes, 200);
  } catch (error) {
    console.error(error);
  }
});

app.get("/uploads/products/:path", async (c) => {
  const urlPath = new URL(c.req.url).pathname;
  const relativePath = urlPath.replace("/uploads/", "");

  const filePath = path.join("./uploads", relativePath);
  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    const contentType = `image/${ext.slice(1)}`;
    return c.body(file, 200, {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000",
    });
  } catch {
    return c.notFound();
  }
});
app.get("/uploads/avatars/:path", async (c) => {
  const urlPath = new URL(c.req.url).pathname;
  const relativePath = urlPath.replace("/uploads", "");

  const filePath = path.join("./uploads", relativePath);

  try {
    const file = await fs.readFile(filePath);
    const ext = path.extname(filePath);
    const contentType = `image/${ext.slice(1)}`;
    return c.body(file, 200, {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age-31536000",
    });
  } catch {
    return c.notFound();
  }
});

//=========================================================Ingredients api
app.get("/api/ingredients", async (c) => {
  const prisma = c.get("prisma");
  const ingredients = await prisma.ingredient.findMany();
  return c.json(ingredients, 200);
});
app.get("/api/ingredients/:id", async (c) => {
  const prisma = c.get("prisma");
  const { id } = c.req.param();
  const ingredient = await prisma.ingredient.findUnique({
    where: { id },
  });
  return c.json(ingredient, 200);
});
app.post("/api/ingredients", async (c) => {
  const prisma = c.get("prisma");
  const { name, price, image } = await c.req.json();
  const ingredient = await prisma.ingredient.create({
    data: {
      name,
      price,
      image,
    },
  });
  return c.json(ingredient, 201);
});
app.put("/api/ingredients/:id", async (c) => {
  const prisma = c.get("prisma");
  const { id } = c.req.param();
  const { name, price, image } = await c.req.json();
  const ingredient = await prisma.ingredient.update({
    where: { id },
    data: {
      name,
      price,
      image,
    },
  });
  return c.json(ingredient, 200);
});
app.delete("/api/ingredients/:id", async (c) => {
  const prisma = c.get("prisma");
  const { id } = c.req.param();
  const ingredient = await prisma.ingredient.delete({
    where: { id },
  });
  return c.json(ingredient, 200);
});

app.route("/api", router);
serve(
  {
    fetch: app.fetch,
    port: 8000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  },
);
