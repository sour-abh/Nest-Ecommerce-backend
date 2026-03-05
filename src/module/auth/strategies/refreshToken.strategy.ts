import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
//RefreshToken Strategy
@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true,
    });
  }
  async validate(req: Request, payload: { sub: string; email: string }) {
    console.log('Refreshtoken Validator called');
    console.log('Payload', { sub: payload.sub, email: payload.email });
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      console.log('no refresh token');
      throw new UnauthorizedException('Refresh Token is not provided');
    }
    const refreshToken = authHeader.replace('Bearer', '').trim();
    if (!refreshToken) {
      console.log('no refresh token');
      throw new UnauthorizedException('Refresh Token is empty after fetch');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        refreshToken: true,
      },
    });
    if (!user || !user.refreshToken) {
      console.log('no refresh token');
      throw new UnauthorizedException('user or refresh token not found ');
    }

    const refreshTokenMatches = await bcrypt.compare(
      refreshToken,
      user.refreshToken,
    );
    if (!refreshTokenMatches) {
      console.log('Refresh token does not matches');
      throw new UnauthorizedException('Refresh Token does not matches');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
