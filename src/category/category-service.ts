import { PrismaClient } from "../generated/prisma/client.js";

class CategoryService {
  constructor(private prisma: PrismaClient) {}

  async getCart(cartToken: string) {
    try {
    } catch (error) {}
  }
  async createCart(data) {}
}

export { CategoryService };
