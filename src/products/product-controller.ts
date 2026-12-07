import type { Context, Next } from "hono";
import { ProductService } from "./product-service.js";
import { prisma } from "../../prisma/prisma-client.js";
import fs, { constants } from "fs/promises";
import path from "path";

class ProductController {
  private productService: ProductService;
  constructor() {
    this.productService = new ProductService(prisma);
  }

  async getAll(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { searchQuery, categoryId } = c.req.query() as {
        searchQuery?: string;
        categoryId?: string;
      };
      const where: any = {};

      if (searchQuery) {
        where.OR = [
          {
            name: { contains: searchQuery, mode: "insensitive" },
          },
          {
            description: { contains: searchQuery, mode: "insensitive" },
          },
        ];
      }
      if (categoryId) {
        where.categoryId = categoryId;
      }

      const products = await prisma.product.findMany({
        where,
        include: { ingredients: true, variants: true, images: true },
      });
      return c.json(products, 200);
    } catch (error) {
      console.error(error);
    }
  }
  async getById(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const product = await prisma.product.findUnique({
        where: { id },
        include: { ingredients: true, variants: true, images: true },
      });
      return c.json(product, 200);
    } catch (error) {
      console.error(error);
    }
  }
  async create(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const {
        name,
        categoryId,
        description,
        rating,
        cookingTime,
        images,
        category,
        ingredientsIds,
      } = await c.req.json();

      const product = await prisma.product.create({
        data: {
          name,
          categoryId,
          images,
          description,
          rating,
          cookingTime,
          category,
          ingredients: {
            connect: ingredientsIds.map((ingredientId: string) => ({
              id: ingredientId,
            })),
          },
        },
        include: { ingredients: true },
      });
      return c.json(product, 201);
    } catch (error) {
      console.error(error);
    }
  }
  async update(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const {
        name,
        categoryId,
        description,
        rating,
        cookingTime,
        images,
        category,
        ingredientsIds,
      } = await c.req.json();
      const product = await prisma.product.update({
        where: { id },
        data: {
          name,
          categoryId,
          images,
          description,
          rating,
          cookingTime,
          category,
          ingredients: {
            connect: ingredientsIds.map((ingredientId: string) => ({
              id: ingredientId,
            })),
          },
        },
        include: { ingredients: true },
      });
      return c.json(product, 200);
    } catch (error) {
      console.error(error);
    }
  }

  async delete(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const product = await prisma.product.delete({
        where: { id },
      });
      return c.json(product, 200);
    } catch (error) {
      console.error(error);
    }
  }
}
export default new ProductController();
