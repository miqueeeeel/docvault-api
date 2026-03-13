import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Document } from '../entities/document.entity';
import { Version } from '../entities/version.entity';
import { CreateDocumentDto, UpdateDocumentDto } from './dto/document.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class DocumentsService {
    constructor(
        @InjectRepository(Document)
        private documentsRepository: Repository<Document>,
        @InjectRepository(Version)
        private versionsRepository: Repository<Version>,
    ) { }

    async create(
        userId: string,
        createDocumentDto: CreateDocumentDto,
        file: Express.Multer.File,
    ): Promise<Document> {
        const document = this.documentsRepository.create({
            ...createDocumentDto,
            userId,
            filePath: file.path,
            currentVersion: 1,
        });

        const savedDocument = await this.documentsRepository.save(document);

        // Create the proper storage path
        const storagePath = path.join(
            'uploads',
            userId,
            savedDocument.id,
            'v1',
        );
        fs.mkdirSync(storagePath, { recursive: true });

        const finalPath = path.join(storagePath, file.originalname);
        fs.renameSync(file.path, finalPath);

        savedDocument.filePath = finalPath;
        await this.documentsRepository.save(savedDocument);

        // Create version record
        const version = this.versionsRepository.create({
            documentId: savedDocument.id,
            versionNumber: 1,
            filePath: finalPath,
        });
        await this.versionsRepository.save(version);

        return savedDocument;
    }

    async findAllByUser(
        userId: string,
        query: {
            search?: string;
            category?: string;
            sort?: string;
            page?: number;
            limit?: number;
        },
    ) {
        const { search, category, sort = 'createdAt', page = 1, limit = 10 } = query;

        const queryBuilder = this.documentsRepository
            .createQueryBuilder('document')
            .where('document.userId = :userId', { userId });

        if (search) {
            queryBuilder.andWhere('document.title ILIKE :search', {
                search: `%${search}%`,
            });
        }

        if (category) {
            queryBuilder.andWhere('document.category = :category', { category });
        }

        const sortOrder = sort.startsWith('-') ? 'DESC' : 'ASC';
        const sortField = sort.replace(/^-/, '');
        queryBuilder.orderBy(`document.${sortField}`, sortOrder);

        const total = await queryBuilder.getCount();
        const documents = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();

        return {
            data: documents,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findAllAdmin(query: {
        search?: string;
        category?: string;
        sort?: string;
        page?: number;
        limit?: number;
    }) {
        const { search, category, sort = 'createdAt', page = 1, limit = 10 } = query;

        const queryBuilder = this.documentsRepository
            .createQueryBuilder('document')
            .leftJoinAndSelect('document.user', 'user');

        if (search) {
            queryBuilder.andWhere('document.title ILIKE :search', {
                search: `%${search}%`,
            });
        }

        if (category) {
            queryBuilder.andWhere('document.category = :category', { category });
        }

        const sortOrder = sort.startsWith('-') ? 'DESC' : 'ASC';
        const sortField = sort.replace(/^-/, '');
        queryBuilder.orderBy(`document.${sortField}`, sortOrder);

        const total = await queryBuilder.getCount();
        const documents = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .getMany();

        return {
            data: documents,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findOne(id: string, userId?: string): Promise<Document> {
        const document = await this.documentsRepository.findOne({
            where: { id },
            relations: ['versions', 'user'],
        });

        if (!document) {
            throw new NotFoundException('Document not found');
        }

        if (userId && document.userId !== userId) {
            throw new ForbiddenException('Access denied');
        }

        return document;
    }

    async update(
        id: string,
        userId: string,
        updateDocumentDto: UpdateDocumentDto,
    ): Promise<Document> {
        const document = await this.findOne(id, userId);
        Object.assign(document, updateDocumentDto);
        return this.documentsRepository.save(document);
    }

    async remove(id: string, userId?: string): Promise<void> {
        const document = await this.findOne(id, userId);

        // Delete files from disk
        const docFolder = path.join('uploads', document.userId, document.id);
        if (fs.existsSync(docFolder)) {
            fs.rmSync(docFolder, { recursive: true, force: true });
        }

        await this.documentsRepository.remove(document);
    }

    getFilePath(document: Document): string {
        return path.resolve(document.filePath);
    }
}
