import type { Response } from 'express';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto } from './dto/document.dto';
export declare class DocumentsController {
    private documentsService;
    constructor(documentsService: DocumentsService);
    create(req: any, file: Express.Multer.File, createDocumentDto: CreateDocumentDto): Promise<import("../entities/document.entity").Document>;
    findAll(req: any, search?: string, category?: string, sort?: string, page?: number, limit?: number): Promise<{
        data: import("../entities/document.entity").Document[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findAllAdmin(search?: string, category?: string, sort?: string, page?: number, limit?: number): Promise<{
        data: import("../entities/document.entity").Document[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    findOne(req: any, id: string): Promise<import("../entities/document.entity").Document>;
    update(req: any, id: string, updateDocumentDto: UpdateDocumentDto): Promise<import("../entities/document.entity").Document>;
    remove(req: any, id: string): Promise<void>;
    adminRemove(id: string): Promise<void>;
    download(req: any, id: string, res: Response): Promise<void>;
}
