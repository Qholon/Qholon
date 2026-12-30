import { UseGuards, applyDecorators } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth } from '@nestjs/swagger';

export const UseJwtAuth = () => applyDecorators(
  UseGuards(AuthGuard('jwt')),
  ApiBearerAuth(),
);
