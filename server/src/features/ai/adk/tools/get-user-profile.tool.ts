import { UsersService } from "../../../users/users.service.js";

export const getUserProfileTool = async (userId: string, usersService: UsersService) => {
  const user = await usersService.getById(userId);
  return {
    id: user.id,
    displayName: user.displayName,
    email: user.email
  };
};
