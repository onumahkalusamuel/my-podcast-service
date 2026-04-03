import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { AtStrategy } from './strategies/at.strategy';

@Module({
  imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
  providers: [AtStrategy],
  exports: [],
})
export class AuthModule {}
