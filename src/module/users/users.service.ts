import {
  BadRequestException,
  Delete,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserResponseDto } from '../../dto/user/userresponse.dto';
import { UpdateUserDto } from '../../dto/user/updateUser.dto';
import * as bcrypt from 'bcrypt';
import { UpdatePasswordDto } from '../../dto/user/update-password.dto';
import { ApiOperation } from '@nestjs/swagger';
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}
  private readonly SALT_ROUNDS = 10;

  async findOne(userId: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        password: false,
      },
    });
    if (!user) {
      throw new NotFoundException('User not Found');
    }
    return user;
  }
  async findAll(): Promise<UserResponseDto[]> {
    const AllUsers = await this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        password: false,
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!AllUsers) {
      throw new NotFoundException('Users not Found');
    }
    return AllUsers;
  }
  async updateUser(
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      throw new NotFoundException('User Not FOund');
    }
    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      const emailTaken = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
      });
      if (emailTaken) {
        throw new NotFoundException('Email already Taken');
      }
    }
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        password: false,
      },
    });
    if (!updatedUser) {
      throw new NotFoundException('User Not FOund');
    }
    return updatedUser;
  }
  async updatePassword(
    userId: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<{ message: string }> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      throw new NotFoundException('User Not Found');
    }
    const isPasswordValid = await bcrypt.compare(
      updatePasswordDto.oldPassword,
      existingUser.password,
    );
    if (!isPasswordValid) {
      throw new NotFoundException('Invalid Password');
    }
    const isSamePassword = await bcrypt.compare(
      updatePasswordDto.newPassword,
      existingUser.password,
    );
    if (isSamePassword) {
      throw new BadRequestException(
        'New Password Cannot be Same as Old Password',
      );
    }
    if (updatePasswordDto.confirmPassword !== updatePasswordDto.newPassword) {
      throw new BadRequestException(
        'New password and confirm Password Not Match',
      );
    }

    const hashedPassword = await bcrypt.hash(
      updatePasswordDto.newPassword,
      this.SALT_ROUNDS,
    );

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });
    if (!updatedUser) {
      throw new NotFoundException('User Not Found');
    }
    return { message: 'Password Updated Successfully' };
  }

  async deleteUser(userId: string): Promise<{ message: string }> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!existingUser) {
      throw new NotFoundException('User Not Found');
    }
    const deletedUser = await this.prisma.user.delete({
      where: { id: userId },
    });
    if (!deletedUser) {
      throw new NotFoundException('User Not Found');
    }
    return { message: 'User Deleted Successfully' };
  }
}
