import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { ContextWithPrisma } from "../../types/index.js";
import { CartService } from "./cart-service.js";
import { prisma } from "../../prisma/prisma-client.js";

class CartController {
  private cartService: CartService;
  constructor() {
    this.cartService = new CartService(prisma);
  }
  async get(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const cartToken = getCookie(c, "cartToken");
      if (!cartToken) {
        return c.json({ totalPrice: 0, cartItems: [], cartToken: null }, 200);
      }
      const cart = await prisma.cart.findFirst({
        where: { cartToken },
        include: {
          cartItems: {
            orderBy: { createdAt: "desc" },
            include: {
              ingredients: true,
              productVariant: {
                include: {
                  product: {
                    include: { images: true, ingredients: true },
                  },
                },
              },
            },
          },
          _count: true,
        },
      });
      if (!cart) {
        return c.json({ totalPrice: 0, cartItems: [] }, 200);
      }
      return c.json(cart, 200);
    } catch (err) {
      return c.json({ error: err.message }, 500);
    }
  }
  async create(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      let cartToken = getCookie(c, "cartToken");

      if (!cartToken) {
        cartToken = crypto.randomUUID();
      }

      const data = await c.req.json();
      const ingredients: string[] = data.ingredients ?? [];

      const finalUserCart = await prisma.$transaction(async (tx) => {
        // 1. Найди корзину
        let userCart = await tx.cart.findFirst({
          where: { cartToken },
          select: { id: true },
        });
        // Иначе создаем
        if (!userCart) {
          userCart = await tx.cart.create({
            data: { cartToken, totalPrice: 0 },
            select: { id: true },
          });
        }

        // 2. Найди CartItem с ТОЧНЫМ match ингредиентов
        const findedCartProduct = await tx.cartItem.findFirst({
          where: {
            cartId: userCart.id,
            productVariantId: data.productVariantId,
            ingredients: {
              every: {
                id: { in: ingredients },
              },
              // some: {},
            },
            AND: ingredients.length === 0 ? { ingredients: { none: {} } } : {},
          },
          include: {
            ingredients: { select: { id: true } },
          },
        });

        // 3. JS exact match (надёжнее Prisma фильтров)
        const existingIds =
          findedCartProduct?.ingredients.map((i) => i.id).sort() ?? [];
        const newIds = [...ingredients].sort();
        const isExactMatch =
          existingIds.length === newIds.length &&
          existingIds.every((id, i) => id === newIds[i]);

        if (isExactMatch && findedCartProduct) {
          // Update quantity
          await tx.cartItem.update({
            where: { id: findedCartProduct.id },
            data: { quantity: findedCartProduct.quantity + 1 },
          });
        } else {
          // Create new CartItem
          await tx.cartItem.create({
            data: {
              cartId: userCart.id,
              productVariantId: data.productVariantId,
              quantity: 1,
              ingredients: {
                connect: ingredients.map((id) => ({ id })),
              },
            },
          });
        }

        // 4. Пересчитай totalPrice из АКТУАЛЬНЫХ данных
        const updatedUserCart = await tx.cart.findUniqueOrThrow({
          where: { id: userCart.id },
          include: {
            cartItems: {
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });

        const totalPrice = updatedUserCart!.cartItems.reduce((acc, item) => {
          const basePrice = item.quantity * item.productVariant.price;
          const ingredientsPrice =
            item.quantity *
            item.ingredients.reduce(
              (sum, ingredient) => sum + ingredient.price,
              0,
            );
          return acc + basePrice + ingredientsPrice;
        }, 0);

        // 5. Сохрани и верни полную корзину
        return tx.cart.update({
          where: { id: userCart.id },
          data: { totalPrice },
          include: {
            cartItems: {
              orderBy: { createdAt: "desc" },
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });
      });

      setCookie(c, "cartToken", cartToken, {
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30,
      });

      return c.json(finalUserCart, 201);
    } catch (error) {
      return c.json({ error: error.message }, 500);
    }
  }
  async update(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();

      const data = (await c.req.json()) as { quantity: number };

      let cartToken = getCookie(c, "cartToken");

      if (!cartToken) {
        return c.json({ error: "No cart token provided" }, 401);
      }
      const cartItem = await prisma.cartItem.findUnique({
        where: { id },
      });
      if (!cartItem) {
        return c.json({ error: "Cart Item not found" }, 404);
      }
      await prisma.cartItem.update({
        where: { id },
        data: { quantity: data.quantity },
      });

      const finalUserCart = await prisma.$transaction(async (tx) => {
        const updatedUserCart = await tx.cart.findUnique({
          where: { cartToken },
          include: {
            cartItems: {
              orderBy: { createdAt: "desc" },
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });

        const totalPrice = updatedUserCart!.cartItems.reduce((acc, item) => {
          const basePrice = item.quantity * item.productVariant.price;
          const ingredientsPrice =
            item.quantity *
            item.ingredients.reduce(
              (sum, ingredient) => sum + ingredient.price,
              0,
            );
          return acc + basePrice + ingredientsPrice;
        }, 0);

        return tx.cart.update({
          where: { cartToken },
          data: { totalPrice },
          include: {
            cartItems: {
              orderBy: { createdAt: "desc" },
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });
      });
      return c.json(finalUserCart, 201);
    } catch (err) {
      console.error(err);
    }
  }
  async deleteOne(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");

      const { id } = c.req.param();
      const cartToken = getCookie(c, "cartToken");
      if (!cartToken) {
        return c.json({ error: "No cart token provided" }, 401);
      }

      const cartItem = await prisma.cartItem.findFirst({
        where: { id },
      });
      if (!cartItem) return c.json({ error: "Cart Item not found" }, 404);

      await prisma.cartItem.delete({
        where: { id },
      });

      const finalUserCart = await prisma.$transaction(async (tx) => {
        const updatedUserCart = await tx.cart.findUnique({
          where: { cartToken },
          include: {
            cartItems: {
              orderBy: { createdAt: "desc" },
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });

        const totalPrice = updatedUserCart!.cartItems.reduce((acc, item) => {
          const basePrice = item.quantity * item.productVariant.price;
          const ingredientsPrice =
            item.quantity *
            item.ingredients.reduce(
              (sum, ingredient) => sum + ingredient.price,
              0,
            );
          return acc + basePrice + ingredientsPrice;
        }, 0);

        return tx.cart.update({
          where: { cartToken },
          data: { totalPrice },
          include: {
            cartItems: {
              orderBy: { createdAt: "desc" },
              include: {
                ingredients: true,
                productVariant: { include: { product: true } },
              },
            },
          },
        });
      });
      return c.json(finalUserCart, 200);
    } catch (err) {
      console.error(err);
    }
  }
  async deleteAll(c: Context<ContextWithPrisma>, next: (error: any) => void) {
    try {
      const prisma = c.get("prisma");
      const cartToken = getCookie(c, "cartToken");
      if (!cartToken) {
        return c.json({ error: "No cart token provided" }, 401);
      }
      await prisma.cartItem.deleteMany({
        where: { cart: { cartToken } },
      });

      return c.json({ message: "Cart cleared" }, 200);
    } catch (err) {
      console.error(err);
    }
  }
}

export const cartController = new CartController();
