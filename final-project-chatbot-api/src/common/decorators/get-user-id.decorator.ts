import { createParamDecorator, ExecutionContext } from '@nestjs/common';

interface IAuthenticatedRequest extends Request {
  user: {
    id: string;
  };
}

export const GetUserId = createParamDecorator(
  (_, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest<IAuthenticatedRequest>();
    return request.user.id;
  },
);
