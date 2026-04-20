export type User = {
  id: string;
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateUserInput = {
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
};

export type GoogleProfileInput = {
  googleId: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
};

export type UpdateMyProfileInput = {
  displayName?: string;
  avatarUrl?: string;
};
