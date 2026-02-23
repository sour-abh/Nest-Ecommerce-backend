import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RoleGuard } from 'src/common/guards/role-auth.guard';
import { UsersService } from './users.service';
import { UserResponseDto } from '../../dto/user/userresponse.dto';
import type { RequestWithUser } from 'src/common/interface/requestUserInterface';
import { Role } from '@prisma/client';
import { Roles } from 'src/common/decorators/roles.decorators';
import { UpdateUserDto } from '../../dto/user/updateUser.dto';
import { UpdatePasswordDto } from '../../dto/user/update-password.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';

@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RoleGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}
  //get user profile
  @Get('me')
  @ApiOperation({ summary: 'Get user Profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile fetched successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getProfile(@Req() req: RequestWithUser) {
    return await this.userService.findOne(req.user.id);
  }

  //get all users for admin access only

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({ summary: 'Get All Users' })
  @ApiResponse({
    status: 200,
    description: 'all users',

    type: [UserResponseDto],
    isArray: true,
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised ',
  })
  async findAll(): Promise<UserResponseDto[]> {
    return this.userService.findAll();
  }
  // get user by Id form Params
  @Get(':id')
  @ApiOperation({ summary: 'Find user by Id' })
  @ApiResponse({
    status: 200,
    description: 'user found by Id',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised',
  })
  async findbyId(@Param('id') id: string): Promise<UserResponseDto> {
    return this.userService.findOne(id);
  }

  //update user profile
  @Patch('me')
  @ApiOperation({ summary: 'Update user Profile' })
  @ApiBody({ description: 'Fields to Update', type: UpdateUserDto })
  @ApiResponse({
    status: 200,
    description: 'user profile updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised',
  })
  @ApiResponse({
    status: 409,
    description: 'Email Already in Use',
  })
  async UpdateUser(
    @GetUser('id')
    userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.userService.updateUser(userId, updateUserDto);
  }
  @Patch('me/password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update user Password' })
  @ApiBody({ description: 'Fields to Update', type: UpdatePasswordDto })
  @ApiResponse({
    status: 200,
    description: 'user password updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised',
  })
  @ApiResponse({
    status: 409,
    description: 'Email Already in Use',
  })
  async UpdatePassword(
    @GetUser('id')
    userId: string,
    @Body() updatePasswordDto: UpdatePasswordDto,
  ): Promise<{ message: string }> {
    return this.userService.updatePassword(userId, updatePasswordDto);
  }

  @Delete('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete the current user' })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised',
  })
  async deleteUser(
    @GetUser('id')
    userId: string,
  ): Promise<{ message: string }> {
    return this.userService.deleteUser(userId);
  }

  //Admin Delete user accounts
  @Delete(':id')
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete user using params' })
  @ApiResponse({
    status: 200,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'unauthorised',
  })
  async deleteUserById(
    @Param('id')
    userId: string,
  ): Promise<{ message: string }> {
    return this.userService.deleteUser(userId);
  }
}
