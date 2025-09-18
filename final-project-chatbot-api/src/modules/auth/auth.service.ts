import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from '../user/entities/user.entity';
import { IJwtPayload } from 'src/common/interfaces/jwt-payload.interface';
import { ConfigService } from '@nestjs/config';
import { RegisterDTO } from './dto/register.dto';
import { UserRole } from 'src/common/enums/user-role.enum';
import { UserDTO } from '../user/dto/user.dto';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  public async validateUser(username: string, pass: string): Promise<User> {
    const user = await this.userService.findByEmail(username);

    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return user;
  }

  // async register(registerDTO: RegisterDTO): Promise<UserDTO> {
  //   const existed = await this.userService.findByEmail(registerDTO.email);
  //   if (existed) throw new ConflictException('Email already exists');

  //   return this.userService.create(registerDTO);
  // }

  public login(user: User) {
    return this.generateTokens(user);
  }

  public async refreshToken(refreshToken: string) {
    try {
      const payload: IJwtPayload = await this.jwtService.verifyAsync(
        refreshToken,
        {
          secret: process.env.JWT_REFRESH_SECRET,
        },
      );

      const user = await this.userService.findOne(payload.id);
      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }

  public generateTokens(user: UserDTO) {
    // const organizationId =
    //   user.organization?.id || user.organization?.id || null;

    const payload: IJwtPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      // organizationId,
      // avatar: user.avatar,
    };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      secret: process.env.JWT_SECRET,
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      secret: process.env.JWT_REFRESH_SECRET,
    });

    return { accessToken, refreshToken };
  }

  public refreshTokens(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<IJwtPayload>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      // const { id, email, role, organizationId, avatar } = payload;

      const newAccessToken = this.jwtService.sign(
        {
          id: payload.id,
          email: payload.email,
          role: payload.role,
          // organizationId: payload.organizationId,
          // avatar: payload.avatar,
        },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.configService.get<string>('JWT_EXPIRES_IN') || '15m',
        },
      );

      const newRefreshToken = this.jwtService.sign(
        {
          id: payload.id,
          email: payload.email,
          role: payload.role,
          // organizationId: payload.organizationId,
          // avatar: payload.avatar,
        },
        {
          secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
          expiresIn:
            this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d',
        },
      );

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      };
    } catch (err) {
      console.error('Refresh token error:', err);
      throw new UnauthorizedException('Invalid or expired refreshToken');
    }
  }

  public async register(registerDTO: RegisterDTO) {
    const user = await this.userService.create({
      ...registerDTO,
      role: UserRole.CUSTOMER,
    });
    return user;
  }
}
