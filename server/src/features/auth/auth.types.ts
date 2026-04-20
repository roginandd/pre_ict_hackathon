export type OAuthProfile = {
  id: string;
  displayName?: string;
  emails?: Array<{ value?: string }>;
  photos?: Array<{ value?: string }>;
};

export type SessionIdentity = {
  id: string;
};

export type AuthTokenPayload = SessionIdentity & {
  type: "access";
};
