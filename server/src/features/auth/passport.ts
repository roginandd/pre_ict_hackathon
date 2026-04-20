import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oidc";
import { env } from "../../app/config/env.js";
import { AuthService } from "./auth.service.js";
import type { OAuthProfile, SessionIdentity } from "./auth.types.js";

export const configurePassport = (authService: AuthService) => {
  passport.use(
    new GoogleStrategy(
      {
        issuer: "https://accounts.google.com",
        authorizationURL: "https://accounts.google.com/o/oauth2/v2/auth",
        tokenURL: "https://oauth2.googleapis.com/token",
        userInfoURL: "https://openidconnect.googleapis.com/v1/userinfo",
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: env.GOOGLE_CALLBACK_URL,
        scope: ["openid", "profile", "email"]
      },
      async (
        _issuer: string,
        profile: OAuthProfile,
        done: (err: Error | null, user?: Express.User) => void
      ) => {
        try {
          const user = await authService.upsertFromGoogleProfile(profile);
          done(null, user);
        } catch (error) {
          done(error instanceof Error ? error : new Error("OAuth verification failed"));
        }
      }
    )
  );

  passport.serializeUser((user: SessionIdentity, done) => {
    done(null, { id: user.id });
  });

  passport.deserializeUser((payload: SessionIdentity, done) => {
    done(null, { id: payload.id });
  });
};
