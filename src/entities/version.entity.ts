import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    ManyToOne,
    JoinColumn,
} from 'typeorm';
import { Document } from './document.entity';

@Entity('versions')
export class Version {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column()
    documentId: string;

    @Column()
    versionNumber: number;

    @Column()
    filePath: string;

    @CreateDateColumn()
    uploadedAt: Date;

    @ManyToOne(() => Document, (document) => document.versions, {
        onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'documentId' })
    document: Document;
}
