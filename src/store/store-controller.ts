import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { ContextWithPrisma } from "../../types/index.js";
import { prisma } from "../../prisma/prisma-client.js";
import { StoreService } from "./store-service.js";

class StoreController {
  private cityService: StoreService;
  constructor() {
    this.cityService = new StoreService(prisma);
  }
  async getAll(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");

      const stores = await prisma.store.findMany();

      return c.json(stores, 200);
    } catch (err) {
      next(err);
    }
  }
  async getAllByCityId(
    c: Context<ContextWithPrisma>,
    next: (error: any) => void,
  ) {
    try {
      const prisma = c.get("prisma");
      const { cityId } = c.req.param();

      const stores = await prisma.store.findMany({
        where: { cityId },
        include: {
          addresses: true,
          city: true,
        },
      });

      return c.json(stores, 200);
    } catch (err) {
      next(err);
    }
  }
  async getOne(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();

      const store = await prisma.store.findFirst({
        where: { id },
        include: {
          addresses: true,
          city: true,
        },
      });

      return c.json(store, 200);
    } catch (err) {
      next(err);
    }
  }
  async create(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const { name, cityId, house, street } = await c.req.json();

      const store = await prisma.$transaction(async (tx) => {
        const existingStore = await tx.store.findFirst({ where: { name } });

        if (existingStore) {
          throw new Error("Store with this name already exists");
        }
        const newStore = await tx.store.create({
          data: {
            name,
            city: { connect: { id: cityId } },
            addresses: { create: { house, street } },
          },
        });

        return newStore;
      });

      return c.json(store, 201);
    } catch (err) {
      if (err instanceof Error && err.message.includes("already exists")) {
        return c.json({ error: err.message }, 400);
      }
      return c.json({ error: "Internal server error" }, 500);
      next(err);
    }
  }
  async update(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
    } catch (err) {
      next(err);
    }
  }
}

export const storeController = new StoreController();
