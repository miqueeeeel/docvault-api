import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Version } from '../entities/version.entity';
import { Document } from '../entities/document.entity';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class VersionsService {
    constructor(
        @InjectRepository(Version)
        private versionsRepository: Repository<Version>,
        @InjectRepository(Document)
        private documentsRepository: Repository<Document>,
    ) { }

    async uploadVersion(
        documentId: string,
        userId: string,
        file: Express.Multer.File,
    ): Promise<Version> {
        const document = await this.documentsRepository.findOne({
            where: { id: documentId, userId },
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        const newVersionNumber = document.currentVersion + 1;

        const storagePath = path.join(
            'uploads',
            userId,
            documentId,
            `v${newVersionNumber}`,
        );
        fs.mkdirSync(storagePath, { recursive: true });

        const finalPath = path.join(storagePath, file.originalname);
        fs.renameSync(file.path, finalPath);

        const version = this.versionsRepository.create({
            documentId,
            versionNumber: newVersionNumber,
            filePath: finalPath,
        });

        await this.versionsRepository.save(version);

        // Update document
        document.currentVersion = newVersionNumber;
        document.filePath = finalPath;
        await this.documentsRepository.save(document);

        return version;
    }

    async findByDocument(documentId: string): Promise<Version[]> {
        return this.versionsRepository.find({
            where: { documentId },
            order: { versionNumber: 'DESC' },
        });
    }

    async downloadVersion(versionId: string): Promise<string> {
        const version = await this.versionsRepository.findOne({
            where: { id: versionId },
        });

        if (!version) {
            throw new NotFoundException('Version not found');
        }

        return path.resolve(version.filePath);
    }
}
