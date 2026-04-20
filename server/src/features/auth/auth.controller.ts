import { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { SessionIdentity } from "./auth.types.js";
import { logoutSchema } from "./auth.schema.js";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  async googleCallback(req: Request, res: Response) {
    const identity = req.user as SessionIdentity | undefined;
    const user = await this.authService.getCurrentUser(identity);
    const accessToken = identity ? this.authService.createAccessToken(identity) : null;

    res.status(200).json({
      data: user,
      auth: accessToken
        ? {
            accessToken,
            tokenType: "Bearer"
          }
        : null
    });
  }

  async me(req: Request, res: Response) {
    const identity = req.user as SessionIdentity | undefined;
    const user = await this.authService.getCurrentUser(identity);

    res.status(200).json({ data: user });
  }

  async logout(req: Request, res: Response) {
    logoutSchema.parse(req.body ?? {});

    await new Promise<void>((resolve, reject) => {
      req.logout((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    await new Promise<void>((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    res.status(200).json({ data: { ok: true } });
  }
}
