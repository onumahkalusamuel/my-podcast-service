import { AppEntity, User } from '@prisma/client';

export type responseType<T = undefined> = {
  success: boolean;
  message: string | string[];
  data?: T;
};

export type JwtPayload = {
  sub: number;
  username: string; //Email or Phone
  app_token: string;
};

export interface AuthUser extends User {
  app_token: AppEntity;
  sub: number;
}
