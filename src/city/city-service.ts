import { PrismaClient } from "../generated/prisma/client.js";

class CityService {
  constructor(private prisma: PrismaClient) {}

  async getCart(cartToken: string) {}
  async createCart() {}
}

export { CityService };
