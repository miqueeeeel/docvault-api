"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const document_entity_1 = require("../entities/document.entity");
const version_entity_1 = require("../entities/version.entity");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
let DocumentsService = class DocumentsService {
    documentsRepository;
    versionsRepository;
    constructor(documentsRepository, versionsRepository) {
        this.documentsRepository = documentsRepository;
        this.versionsRepository = versionsRepository;
    }
    async create(userId, createDocumentDto, file) {
        const document = this.documentsRepository.create({
            ...createDocumentDto,
            userId,
            filePath: file.path,
            currentVersion: 1,
        });
        const savedDocument = await this.documentsRepository.save(document);
        const storagePath = path.join('uploads', userId, savedDocument.id, 'v1');
        fs.mkdirSync(storagePath, { recursive: true });
        const finalPath = path.join(storagePath, file.originalname);
        fs.renameSync(file.path, finalPath);
        savedDocument.filePath = finalPath;
        await this.documentsRepository.save(savedDocument);
        const version = this.versionsRepository.create({
            documentId: savedDocument.id,
            versionNumber: 1,
            filePath: finalPath,
        });
        await this.versionsRepository.save(version);
        return savedDocument;
    }
    async findAllByUser(userId, query) {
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
    async findAllAdmin(query) {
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
    async findOne(id, userId) {
        const document = await this.documentsRepository.findOne({
            where: { id },
            relations: ['versions', 'user'],
        });
        if (!document) {
            throw new common_1.NotFoundException('Document not found');
        }
        if (userId && document.userId !== userId) {
            throw new common_1.ForbiddenException('Access denied');
        }
        return document;
    }
    async update(id, userId, updateDocumentDto) {
        const document = await this.findOne(id, userId);
        Object.assign(document, updateDocumentDto);
        return this.documentsRepository.save(document);
    }
    async remove(id, userId) {
        const document = await this.findOne(id, userId);
        const docFolder = path.join('uploads', document.userId, document.id);
        if (fs.existsSync(docFolder)) {
            fs.rmSync(docFolder, { recursive: true, force: true });
        }
        await this.documentsRepository.remove(document);
    }
    getFilePath(document) {
        return path.resolve(document.filePath);
    }
};
exports.DocumentsService = DocumentsService;
exports.DocumentsService = DocumentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(document_entity_1.Document)),
    __param(1, (0, typeorm_1.InjectRepository)(version_entity_1.Version)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DocumentsService);
//# sourceMappingURL=documents.service.js.map