import { Request, Response } from "express";
import { updateMyProfileSchema } from "./users.schema.js";
import { UsersService } from "./users.service.js";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";

export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  async getMe(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const user = await this.usersService.getById(userId);

    res.status(200).json({ data: user });
  }

  async updateMe(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = updateMyProfileSchema.parse(req.body);
    const user = await this.usersService.updateMyProfile(userId, input);

    res.status(200).json({ data: user });
  }
}
