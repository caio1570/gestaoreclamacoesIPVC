import multer from 'multer';

const formatosPermitidos = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const fileFilter = (req, file, cb) => {
    if (formatosPermitidos.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Apenas são permitidas imagens JPEG, PNG e WebP.'));
    }
};

// A imagem fica em memória; o validarImagem converte-a e guarda-a no MongoDB.
const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: {
        // O Vercel recusa pedidos acima de 4,5 MB.
        fileSize: 4 * 1024 * 1024,
        files: 1
    }
});

export default upload;