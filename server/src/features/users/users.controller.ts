import { Request, Response } from "express";
import { createAvatarUploadSchema, updateMyProfileSchema } from "./users.schema.js";
import { UsersService } from "./users.service.js";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";
import { BadRequestError } from "../../shared/errors/bad-request.error.js";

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

  async createAvatarUpload(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    const input = createAvatarUploadSchema.parse(req.body);
    const upload = await this.usersService.createMyAvatarUpload(userId, input.contentType);

    res.status(200).json({ data: upload });
  }

  async uploadImage(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    if (!req.file) {
      throw new BadRequestError("Image file is required");
    }

    const upload = await this.usersService.uploadMyImage(userId, req.file);

    res.status(200).json({ data: upload });
  }

  async uploadPdf(req: Request, res: Response) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedError();
    }

    if (!req.file) {
      throw new BadRequestError("PDF or document file is required");
    }

    const upload = await this.usersService.uploadMyDocument(userId, req.file);

    res.status(200).json({ data: upload });
  }
}
