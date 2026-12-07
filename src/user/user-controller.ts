import type { Context, Next } from "hono";
import { UserService } from "./user-service.js";
import { prisma } from "../../prisma/prisma-client.js";

class UserController {
  private userService: UserService;
  constructor() {
    this.userService = new UserService(prisma);
  }
}

export default new UserController();
