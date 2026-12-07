import type { Context, Next } from "hono";
import { AddressService } from "./address-service.js";
import { prisma } from "../../prisma/prisma-client.js";

class AddressController {
  private addressService: AddressService;
  constructor() {
    this.addressService = new AddressService(prisma);
  }

  async getAll(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const addresses = await prisma.userAddress.findMany();
      return c.json(addresses, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Internal server error" }, 500);
    }
  }
  async getById(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const address = await prisma.userAddress.findUnique({
        where: { id },
        include: { user: true },
      });
      return c.json(address, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Internal server error" }, 500);
    }
  }
  async create(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { house, street, cityId, userId } = await c.req.json();
      const address = await prisma.userAddress.create({
        data: {
          house,
          street,
          city: { connect: { id: cityId } },
          user: { connect: { id: userId } },
        },
      });
      return c.json(address, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Internal server error" }, 500);
    }
  }
  async update(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const { house, street } = await c.req.json();
      const address = await prisma.userAddress.update({
        where: { id },
        data: {
          house,
          street,
        },
      });
      return c.json(address, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Internal server error" }, 500);
    }
  }
  async delete(c: Context, next: Next) {
    try {
      const prisma = c.get("prisma");
      const { id } = c.req.param();
      const address = await prisma.userAddress.delete({
        where: { id },
      });
      return c.json(address, 200);
    } catch (error) {
      console.error(error);
      return c.json({ error: "Internal server error" }, 500);
    }
  }
}
export default new AddressController();
