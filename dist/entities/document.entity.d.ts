import { User } from './user.entity';
import { Version } from './version.entity';
export declare class Document {
    id: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    filePath: string;
    currentVersion: number;
    userId: string;
    createdAt: Date;
    updatedAt: Date;
    user: User;
    versions: Version[];
}
