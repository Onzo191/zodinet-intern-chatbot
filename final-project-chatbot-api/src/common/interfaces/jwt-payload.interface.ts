import { UserRole } from '../enums/user-role.enum';

export interface IJwtPayload {
  id: string;
  email: string;
  role: UserRole;
  // organizationId: string | null;
  // avatar?: string;
  iat?: number;
  exp?: number;
}
