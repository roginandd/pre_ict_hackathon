import { Request } from "express";

export type SessionUser = {
  id: string;
};

export type AuthenticatedRequest = Request & {
  user?: Express.User;
};
