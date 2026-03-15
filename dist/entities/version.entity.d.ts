import { Document } from './document.entity';
export declare class Version {
    id: string;
    documentId: string;
    versionNumber: number;
    filePath: string;
    uploadedAt: Date;
    document: Document;
}
