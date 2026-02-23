import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from '../../dto/auth/register.dto';
import { AuthResponseDto } from '../../dto/auth/authresponse.dto';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { LoginDto } from '../../dto/auth/loginDto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(201)
  @ApiOperation({
    summary: 'Register a new User',
    description: 'Create a new user using email',
  })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request, Validation Failed,or user already exists ',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server error',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests,Rate limiting active',
  })
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RefreshTokenGuard)
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Generate new access token using refresh token',
  })
  @ApiBearerAuth('JWT-Refresh')
  @ApiResponse({
    status: 200,
    description: 'Access token refreshed successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized,Invalid or expired refresh token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server error',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests,Rate limiting active',
  })
  async refresh(@GetUser('id') userId: string): Promise<AuthResponseDto> {
    return await this.authService.refreshTokens(userId);
  }
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login',
    description: 'Login using email and password',
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized,Invalid credentials',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server error',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests,Rate limiting active',
  })
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Logout',
    description: 'Logout user by clearing refresh token',
  })
  @ApiBearerAuth('JWT-auth')
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
    type: Object,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized,Invalid or expired access token',
  })
  @ApiResponse({
    status: 500,
    description: 'Internal Server error',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests,Rate limiting active',
  })
  async logout(@GetUser('id') userId: string): Promise<{ message: string }> {
    await this.authService.logout(userId);
    return { message: 'Logout successfully' };
  }
}
