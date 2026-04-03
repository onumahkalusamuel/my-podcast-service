import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthUser, JwtPayload } from '../../types';
import { AppEntity, User } from '@prisma/client';

@Injectable()
export class AtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const jwtSecret = config.get<string>('AT_SECRET');
    if (!jwtSecret) throw new Error('AT_SECRET is not defined in env');

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    // TODO: Just a bypass
    if (!payload.app_token) return this.dummy(payload);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid or unknown user');
    }

    if (!payload.app_token) {
      throw new ForbiddenException(['Missing app_token in payload']);
    }

    const appToken = await this.prisma.appEntity.findFirst({
      where: {
        app_token: payload.app_token,
        userId: user.id,
      },
    });
    if (!appToken) {
      throw new UnauthorizedException('App token not valid for user');
    }

    return { ...user, sub: payload.sub, app_token: appToken };
  }

  async dummy(payload: JwtPayload): Promise<AuthUser> {
    const user: User = {
      id: payload.sub,
      email: payload.username,
      phone: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      username: payload.username,
      profileId: payload.sub,
      s3Root: 'demo-user',
      email_verified_at: new Date(),
      phone_verified_at: new Date(),
      deletedAt: new Date(),
      publicKey: 'xxx',
    };

    const appToken: AppEntity = {
      id: payload.sub,
      app_token: 'demo-token',
      userId: payload.sub,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const exists = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!exists) {
      const checkProfile = await this.prisma.profile.findUnique({ where: { id: user.profileId } });
      if (!checkProfile) {
        const profile = await this.prisma.profile.create({
          data: { id: user.profileId, name: 'Demo User' },
        });
        await this.prisma.profile.create({ data: profile });
      }
      await this.prisma.user.create({ data: user });
    }

    const tokenExists = await this.prisma.appEntity.findFirst({
      where: { app_token: appToken.app_token },
    });

    if (!tokenExists) {
      await this.prisma.appEntity.create({ data: appToken });
    }

    return { ...user, sub: payload.sub, app_token: appToken };
  }
}
