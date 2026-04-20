import { NotFoundError } from "../../shared/errors/not-found.error.js";
import { UsersRepository } from "./users.repository.js";
import type { UpdateMyProfileInput } from "./users.types.js";

export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async getById(id: string) {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }

  async updateMyProfile(id: string, input: UpdateMyProfileInput) {
    const user = await this.usersRepository.updateMyProfile(id, input);
    if (!user) {
      throw new NotFoundError("User not found");
    }

    return user;
  }
}
