import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { User } from '../../modules/user/entities/user.entity';

// export interface User {
//   id: string;
//   email: string;
//   role: UserRole;
//   iat: number;
//   exp: number;
// }

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): User | null => {
    const request = ctx.switchToHttp().getRequest<Request & { user?: User }>();
    return request.user ?? null;
  },
);
