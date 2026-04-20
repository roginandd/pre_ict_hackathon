import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../app/config/env.js";
import { UsersRepository } from "../users/users.repository.js";
import type { AuthTokenPayload, OAuthProfile, SessionIdentity } from "./auth.types.js";
import { UnauthorizedError } from "../../shared/errors/unauthorized.error.js";

export class AuthService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async upsertFromGoogleProfile(profile: OAuthProfile): Promise<SessionIdentity> {
    const email = profile.emails?.[0]?.value;

    if (!email) {
      throw new UnauthorizedError("Google account does not include an email");
    }

    const user = await this.usersRepository.upsertFromGoogleProfile({
      googleId: profile.id,
      email,
      displayName: profile.displayName ?? email,
      avatarUrl: profile.photos?.[0]?.value
    });

    return { id: user.id };
  }

  async getCurrentUser(identity: SessionIdentity | undefined) {
    if (!identity) {
      return null;
    }

    return this.usersRepository.findById(identity.id);
  }

  createAccessToken(identity: SessionIdentity) {
    const payload: AuthTokenPayload = {
      id: identity.id,
      type: "access"
    };

    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
      subject: identity.id
    });
  }

  verifyAccessToken(token: string): SessionIdentity {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);

      if (
        typeof decoded !== "object" ||
        decoded === null ||
        decoded.type !== "access" ||
        typeof decoded.sub !== "string"
      ) {
        throw new UnauthorizedError("Invalid access token");
      }

      return { id: decoded.sub };
    } catch {
      throw new UnauthorizedError("Invalid or expired access token");
    }
  }
}
