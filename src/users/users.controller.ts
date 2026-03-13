import {
    Controller,
    Get,
    Patch,
    Param,
    Body,
    UseGuards,
    Request,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../entities/user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private usersService: UsersService) { }

    @Get('me')
    getProfile(@Request() req) {
        return this.usersService.findById(req.user.id);
    }

    @Get()
    @UseGuards(RolesGuard)
    @Roles('admin')
    findAll() {
        return this.usersService.findAll();
    }

    @Patch(':id/role')
    @UseGuards(RolesGuard)
    @Roles('admin')
    updateRole(
        @Param('id') id: string,
        @Body('role') role: UserRole,
    ) {
        return this.usersService.updateRole(id, role);
    }
}
