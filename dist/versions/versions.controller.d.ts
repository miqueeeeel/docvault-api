import type { Response } from 'express';
import { VersionsService } from './versions.service';
export declare class VersionsController {
    private versionsService;
    constructor(versionsService: VersionsService);
    uploadVersion(req: any, documentId: string, file: Express.Multer.File): Promise<import("../entities/version.entity").Version>;
    findByDocument(documentId: string): Promise<import("../entities/version.entity").Version[]>;
    downloadVersion(versionId: string, res: Response): Promise<void>;
}
