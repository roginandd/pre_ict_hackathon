import { UsersRepository } from "../users/users.repository.js";
import type { OAuthProfile, SessionIdentity } from "./auth.types.js";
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
}
