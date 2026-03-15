"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VersionsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const multer_1 = require("multer");
const path_1 = require("path");
const uuid_1 = require("uuid");
const versions_service_1 = require("./versions.service");
const jwt_auth_guard_1 = require("../auth/jwt-auth.guard");
const multerOptions = {
    storage: (0, multer_1.diskStorage)({
        destination: './uploads/temp',
        filename: (req, file, cb) => {
            const uniqueSuffix = (0, uuid_1.v4)();
            cb(null, `${uniqueSuffix}${(0, path_1.extname)(file.originalname)}`);
        },
    }),
    limits: {
        fileSize: 50 * 1024 * 1024,
    },
};
let VersionsController = class VersionsController {
    versionsService;
    constructor(versionsService) {
        this.versionsService = versionsService;
    }
    uploadVersion(req, documentId, file) {
        return this.versionsService.uploadVersion(documentId, req.user.id, file);
    }
    findByDocument(documentId) {
        return this.versionsService.findByDocument(documentId);
    }
    async downloadVersion(versionId, res) {
        const filePath = await this.versionsService.downloadVersion(versionId);
        res.download(filePath);
    }
};
exports.VersionsController = VersionsController;
__decorate([
    (0, common_1.Post)('documents/:id/versions'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', multerOptions)),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], VersionsController.prototype, "uploadVersion", null);
__decorate([
    (0, common_1.Get)('documents/:id/versions'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], VersionsController.prototype, "findByDocument", null);
__decorate([
    (0, common_1.Get)('versions/:versionId/download'),
    __param(0, (0, common_1.Param)('versionId')),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], VersionsController.prototype, "downloadVersion", null);
exports.VersionsController = VersionsController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [versions_service_1.VersionsService])
], VersionsController);
//# sourceMappingURL=versions.controller.js.map