import { Repository } from 'typeorm';
import { Document } from '../entities/document.entity';
import { Version } from '../entities/version.entity';
import { CreateDocumentDto, UpdateDocumentDto } from './dto/document.dto';
export declare class DocumentsService {
    private documentsRepository;
    private versionsRepository;
    constructor(documentsRepository: Repository<Document>, versionsRepository: Repository<Version>);
    create(userId: string, createDocumentDto: CreateDocumentDto, file: Express.Multer.File): Promise<Document>;
    findAllByUser(userId: string, query: {
        search?: string;
        category?: string;
        sort?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Document[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findAllAdmin(query: {
        search?: string;
        category?: string;
        sort?: string;
        page?: number;
        limit?: number;
    }): Promise<{
        data: Document[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(id: string, userId?: string): Promise<Document>;
    update(id: string, userId: string, updateDocumentDto: UpdateDocumentDto): Promise<Document>;
    remove(id: string, userId?: string): Promise<void>;
    getFilePath(document: Document): string;
}
