import type { User } from "../generated/prisma/client.js";

export class UserDto {
  id: string;
  email: string;
  isActivated: boolean;
  avatar: string | null;

  constructor(model: User) {
    this.id = model.id;
    this.email = model.email;
    this.isActivated = model.isActivated;
    this.avatar = model.avatar;
  }
}
