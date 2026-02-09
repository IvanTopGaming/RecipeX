import {
  Controller,
  Body,
  Patch,
  Get,
  Delete,
  Param,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Patch('me')
  updateProfile(@Request() req: any, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.updateProfile(req.user.id, updateUserDto);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAll(@Request() req: any) {
    if (req.user.role !== 'ADMIN')
      throw new ForbiddenException('Admin access required');
    return this.usersService.findAll();
  }

  @UseGuards(AuthGuard('jwt'))
  @Get('admin/stats')
  getStats(@Request() req: any) {
    if (req.user.role !== 'ADMIN')
      throw new ForbiddenException('Admin access required');
    return this.usersService.getAdminStats();
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id/role')
  updateRole(
    @Param('id') id: string,
    @Body() dto: UpdateRoleDto,
    @Request() req: any,
  ) {
    if (req.user.role !== 'ADMIN')
      throw new ForbiddenException('Admin access required');
    if (req.user.id === id)
      throw new ForbiddenException('Cannot change your own role');
    return this.usersService.updateRole(id, dto.role);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id') id: string, @Request() req: any) {
    if (req.user.role !== 'ADMIN')
      throw new ForbiddenException('Admin access required');
    if (req.user.id === id)
      throw new ForbiddenException('Cannot delete yourself');
    return this.usersService.remove(id);
  }
}
