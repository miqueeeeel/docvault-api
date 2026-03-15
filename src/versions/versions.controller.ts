import {
    Controller,
    Get,
    Post,
    Param,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    Request,
    Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { VersionsService } from './versions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

const multerOptions = {
    storage: diskStorage({
        destination: './uploads/temp',
        filename: (req, file, cb) => {
            const uniqueSuffix = uuidv4();
            cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
    }),
    limits: {
        fileSize: 50 * 1024 * 1024,
    },
};

@Controller()
@UseGuards(JwtAuthGuard)
export class VersionsController {
    constructor(private versionsService: VersionsService) { }

    @Post('documents/:id/versions')
    @UseInterceptors(FileInterceptor('file', multerOptions))
    uploadVersion(
        @Request() req,
        @Param('id') documentId: string,
        @UploadedFile() file: Express.Multer.File,
    ) {
        return this.versionsService.uploadVersion(documentId, req.user.id, file);
    }

    @Get('documents/:id/versions')
    findByDocument(@Param('id') documentId: string) {
        return this.versionsService.findByDocument(documentId);
    }

    @Get('versions/:versionId/download')
    async downloadVersion(
        @Param('versionId') versionId: string,
        @Res() res: Response,
    ) {
        const filePath = await this.versionsService.downloadVersion(versionId);
        res.download(filePath);
    }
}
