import { PrismaClient } from "../generated/prisma/client.js";

class ProductService {
  constructor(private prisma: PrismaClient) {}

  async getCart(cartToken: string) {
    try {
    } catch (error) {}
  }
  async createCart(data) {}
}

export { ProductService };
