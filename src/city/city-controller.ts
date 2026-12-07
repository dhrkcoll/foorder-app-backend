import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { ContextWithPrisma } from "../../types/index.js";
import { prisma } from "../../prisma/prisma-client.js";
import { CityService } from "./city-service.js";

class CityController {
  private cityService: CityService;
  constructor() {
    this.cityService = new CityService(prisma);
  }
  async getAll(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");

      const cities = await prisma.city.findMany({
        include: {
          stores: {
            include: { addresses: true },
          },
        },
      });

      return c.json(cities, 201);
    } catch (err) {
      next(err);
    }
  }
  async getOne(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");

      const { id } = c.req.param();

      const city = await prisma.city.findUnique({
        where: { id },
      });

      return c.json(city, 201);
    } catch (err) {
      next(err);
    }
  }
  async create(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const { name } = await c.req.json();

      const city = await prisma.city.create({
        data: {
          name,
        },
      });

      return c.json(city, 201);
    } catch (err) {
      next(err);
    }
  }
}

export const cityController = new CityController();
