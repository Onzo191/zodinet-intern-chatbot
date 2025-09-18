import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDTO } from './dto/login.dto';
import { RegisterDTO } from './dto/register.dto';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';

@ApiTags('Authentication')
@Controller({
  path: '/auth',
  version: '1',
})
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ResponseMessage('Login successfully')
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticate a user with email and password to receive an access token.',
  })
  @ApiBody({ type: LoginDTO })
  @ApiResponse({
    status: 200,
    description: 'Login successfully',
    schema: {
      example: {
        status: 'success',
        code: 200,
        message: 'Login successfully',
        data: {
          accessToken: 'JWT_TOKEN',
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid email or password',
    schema: {
      example: {
        status: 'error',
        code: 401,
        message: 'Bad Credentials',
        error: 'Unauthorized',
      },
    },
  })
  public async login(@Body() loginDTO: LoginDTO) {
    const user = await this.authService.validateUser(
      loginDTO.email,
      loginDTO.password,
    );
    if (!user) {
      throw new UnauthorizedException('Bad Credentials');
    }
    const token = this.authService.login(user);
    return { data: token };
  }

  @Post('token')
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Use refresh token to get a new access token.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        grantType: {
          type: 'string',
          example: 'refreshToken',
        },
        refreshToken: {
          type: 'string',
          example: 'YOUR_REFRESH_TOKEN',
        },
      },
      required: ['grantType', 'refreshToken'],
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    schema: {
      example: {
        status: 'success',
        code: 200,
        message: 'Token refreshed successfully',
        data: {
          accessToken: 'NEW_JWT_TOKEN',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid grant type',
    schema: {
      example: {
        status: 'error',
        code: 400,
        message: 'Invalid grantType',
        error: 'Bad Request',
      },
    },
  })
  public refresh(@Body() body: { grantType: string; refreshToken: string }) {
    if (body.grantType !== 'refreshToken') {
      throw new BadRequestException('Invalid grantType');
    }
    return this.authService.refreshTokens(body.refreshToken);
  }

  @Post('register')
  @ResponseMessage('Register successfully')
  @ApiOperation({
    summary: 'Register new user',
    description: 'Create a new user account and receive an access token.',
  })
  @ApiBody({ type: RegisterDTO })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    schema: {
      example: {
        status: 'success',
        code: 201,
        message: 'Register successfully',
        data: {
          accessToken: 'JWT_TOKEN',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed',
    schema: {
      example: {
        status: 'error',
        code: 400,
        message: 'Email already exists',
        error: 'Bad Request',
      },
    },
  })
  public async register(@Body() registerDTO: RegisterDTO) {
    return await this.authService.register(registerDTO);
  }
}
