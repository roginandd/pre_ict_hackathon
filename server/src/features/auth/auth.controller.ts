import { Request, Response } from "express";
import { AuthService } from "./auth.service.js";
import { SessionIdentity } from "./auth.types.js";
import { logoutSchema } from "./auth.schema.js";
import { config } from "../../config/env.js";

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  async googleCallback(req: Request, res: Response) {
    const identity = req.user as SessionIdentity | undefined;
    const user = await this.authService.getCurrentUser(identity);
    const accessToken = identity ? this.authService.createAccessToken(identity) : null;

    if (accessToken) {
      const redirectUrl = new URL("/login", config.clientUrl);
      redirectUrl.searchParams.set("accessToken", accessToken);

      res.redirect(302, redirectUrl.toString());
      return;
    }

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

    res.status(200).json({ data: { ok: true } });
  }
}
