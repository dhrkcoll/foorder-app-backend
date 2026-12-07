import type { Context, Next } from "hono";
import { CategoryService } from "./category-service.js";
import { prisma } from "../../prisma/prisma-client.js";

class CategoryController {
  private categoryService: CategoryService;
  constructor() {
    this.categoryService = new CategoryService(prisma);
  }

  async getAll(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");

      const categories = await prisma.category.findMany({});
      return c.json(categories, 200);
    } catch (error) {
      console.error(error);
    }
  }
  async getById(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          products: true,
        },
      });

      return c.json(category, 200);
    } catch (error) {
      console.error(error);
    }
  }
  async create(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { name, icon } = await c.req.json();
      const category = await prisma.category.create({
        data: {
          name,
          icon,
        },
      });
      return c.json(category, 201);
    } catch (error) {
      console.error(error);
    }
  }
  async update(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const { name, icon } = await c.req.json();
      const category = await prisma.category.update({
        where: { id },
        data: {
          name,
          icon,
        },
      });
      return c.json(category, 200);
    } catch (error) {
      console.error(error);
    }
  }
  async delete(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const category = await prisma.category.delete({
        where: { id },
      });
      return c.json(category, 200);
    } catch (error) {
      console.error(error);
    }
  }
}
export default new CategoryController();
