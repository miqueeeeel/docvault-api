import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    Request,
    Res,
    ParseIntPipe,
    DefaultValuePipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto, UpdateDocumentDto } from './dto/document.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

const ALLOWED_MIMETYPES = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/msword',
    'application/vnd.ms-excel',
    'image/png',
    'image/jpeg',
    'image/jpg',
];

const multerOptions = {
    storage: diskStorage({
        destination: './uploads/temp',
        filename: (req, file, cb) => {
            const uniqueSuffix = uuidv4();
            cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
    }),
    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIMETYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('File type not allowed'), false);
        }
    },
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
    },
};

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
    constructor(private documentsService: DocumentsService) { }

    @Post()
    @UseInterceptors(FileInterceptor('file', multerOptions))
    create(
        @Request() req,
        @UploadedFile() file: Express.Multer.File,
        @Body() createDocumentDto: CreateDocumentDto,
    ) {
        return this.documentsService.create(req.user.id, createDocumentDto, file);
    }

    @Get()
    findAll(
        @Request() req,
        @Query('search') search?: string,
        @Query('category') category?: string,
        @Query('sort') sort?: string,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    ) {
        return this.documentsService.findAllByUser(req.user.id, {
            search,
            category,
            sort,
            page,
            limit,
        });
    }

    @Get('admin/all')
    @UseGuards(RolesGuard)
    @Roles('admin')
    findAllAdmin(
        @Query('search') search?: string,
        @Query('category') category?: string,
        @Query('sort') sort?: string,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page?: number,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit?: number,
    ) {
        return this.documentsService.findAllAdmin({
            search,
            category,
            sort,
            page,
            limit,
        });
    }

    @Get(':id')
    findOne(@Request() req, @Param('id') id: string) {
        return this.documentsService.findOne(id, req.user.id);
    }

    @Patch(':id')
    update(
        @Request() req,
        @Param('id') id: string,
        @Body() updateDocumentDto: UpdateDocumentDto,
    ) {
        return this.documentsService.update(id, req.user.id, updateDocumentDto);
    }

    @Delete(':id')
    remove(@Request() req, @Param('id') id: string) {
        return this.documentsService.remove(id, req.user.id);
    }

    @Delete('admin/:id')
    @UseGuards(RolesGuard)
    @Roles('admin')
    adminRemove(@Param('id') id: string) {
        return this.documentsService.remove(id);
    }

    @Get(':id/download')
    async download(@Request() req, @Param('id') id: string, @Res() res: Response) {
        const document = await this.documentsService.findOne(id, req.user.id);
        const filePath = this.documentsService.getFilePath(document);
        res.download(filePath);
    }
}
