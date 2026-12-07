import { PrismaClient } from "../generated/prisma/client.js";

class StoreService {
  constructor(private prisma: PrismaClient) {}

  async getStore() {}
  async createStore() {}
}

export { StoreService };
