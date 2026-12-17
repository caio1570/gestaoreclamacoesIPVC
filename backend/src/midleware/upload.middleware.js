import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';

const pastaUploads = path.resolve('uploads');

if (!fs.existsSync(pastaUploads)) {
    fs.mkdirSync(pastaUploads, { recursive: true });
}

const formatosPermitidos = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp'
};

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, pastaUploads);
    },

    filename: (req, file, cb) => {
        const extensao = formatosPermitidos[file.mimetype];
        const nome = randomUUID() + extensao;

        cb(null, nome);
    }
});

const fileFilter = (req, file, cb) => {
    if (formatosPermitidos[file.mimetype]) {
        cb(null, true);
    } else {
        cb(new Error('Apenas são permitidas imagens JPEG, PNG e WebP.'));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
});

export default upload;