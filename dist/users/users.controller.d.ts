import { UsersService } from './users.service';
import { UserRole } from '../entities/user.entity';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<import("../entities/user.entity").User | null>;
    findAll(): Promise<import("../entities/user.entity").User[]>;
    updateRole(id: string, role: UserRole): Promise<import("../entities/user.entity").User | null>;
}
