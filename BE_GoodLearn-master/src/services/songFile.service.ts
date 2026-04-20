import prisma from '@src/config/prisma';
import { uploadBuffer } from '@src/helpers/upload';
import { FileType } from '@prisma/client';

export interface SongFileUpload {
    file: Express.Multer.File;
    usageType: 'thumbnail' | 'lrc' | 'audio_original' | 'audio_karaoke';
}

const getFileType = (usageType: string): FileType => {
    switch (usageType) {
        case 'thumbnail':
            return FileType.thumbnail;
        case 'lrc':
            return FileType.document;
        case 'audio_original':
        case 'audio_karaoke':
            return FileType.audio;
        default:
            return FileType.raw_upload;
    }
};

export const uploadSongFile = async (
    songId: string,
    file: Express.Multer.File,
    usageType: 'thumbnail' | 'lrc' | 'audio_original' | 'audio_karaoke'
) => {
    const fileExtension =
        file.originalname.split('.').pop()?.toLowerCase() || '';
    const storedFileName = `song-${songId}-${file.originalname}`;
    const storageKey = `songs/${songId}/${storedFileName}`;

    // Upload to MinIO
    await uploadBuffer(file.buffer, storageKey, file.mimetype);

    // Create File record
    const newFile = await prisma.file.create({
        data: {
            bucketName: process.env.BUCKET_NAME || 'goodlearn',
            storageKey,
            originalFileName: file.originalname,
            storedFileName,
            fileExtension,
            fileType: getFileType(usageType),
            mimeType: file.mimetype,
            sizeBytes: file.size,
            storageUrl: storageKey,
            visibility: 'public',
            status: 'completed',
        },
    });

    // Create SongFile link (SongFile model only has: songId, fileId, usageType)
    const songFile = await prisma.songFile.create({
        data: {
            songId,
            fileId: newFile.id,
            usageType,
        },
        include: {
            file: true,
        },
    });

    return songFile;
};

export const uploadSongFiles = async (
    songId: string,
    files: SongFileUpload[]
) => {
    const results = await Promise.all(
        files.map(({ file, usageType }) =>
            uploadSongFile(songId, file, usageType)
        )
    );

    return results;
};
