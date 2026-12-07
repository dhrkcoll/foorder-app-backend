import { PrismaClient } from "../generated/prisma/client.js";

class CartService {
  constructor(private prisma: PrismaClient) {}

  async getCart(cartToken: string) {
    console.log("🟩🟩🟩 CART SERVICE getCart CALLED, token:", cartToken); // <-- VERY OBVIOUS
    try {
      const cart = await this.prisma.cart.findFirst({
        where: { cartToken },
        include: {
          cartItems: {
            orderBy: { createdAt: "desc" },
            include: {
              ingredients: true,
              productVariant: { include: { product: true } },
            },
          },

          _count: true,
        },
      });
      console.log("🟪🟪🟪 after findFirst, cart =", cart);
      if (!cart) {
        console.log("🟨 Cart not found, returning default");
        return { totalPrice: 0, cartItems: [] };
      }
      return { totalPrice: cart.totalPrice, cartItems: cart.cartItems };
    } catch (error) {
      console.error("🔴 getCart FAILED inside prisma:", error);
      throw error;
    }
  }
  async createCart(data) {}
}

export { CartService };
