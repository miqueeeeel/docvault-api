import { Repository } from 'typeorm';
import { Version } from '../entities/version.entity';
import { Document } from '../entities/document.entity';
export declare class VersionsService {
    private versionsRepository;
    private documentsRepository;
    constructor(versionsRepository: Repository<Version>, documentsRepository: Repository<Document>);
    uploadVersion(documentId: string, userId: string, file: Express.Multer.File): Promise<Version>;
    findByDocument(documentId: string): Promise<Version[]>;
    downloadVersion(versionId: string): Promise<string>;
}
