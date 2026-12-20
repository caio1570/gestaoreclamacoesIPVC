import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import Imagem from '../models/Imagem.js';

export const validarImagem = async (req, res, next) => {
    if (!req.file) {
        return next();
    }

    try {
        const imagem = sharp(req.file.buffer, {
            limitInputPixels: 25000000
        });

        const metadata = await imagem.metadata();

        const formatosPermitidos = [
            'jpeg',
            'png',
            'webp'
        ];

        if (!formatosPermitidos.includes(metadata.format)) {
            throw new Error('Formato de imagem inválido.');
        }

        const dados = await imagem
            .rotate()
            .resize({
                width: 1920,
                height: 1920,
                fit: 'inside',
                withoutEnlargement: true
            })
            .webp({
                quality: 85
            })
            .toBuffer();

        const nome = randomUUID() + '.webp';

        await Imagem.create({ nome, dados });

        req.file.filename = nome;
        req.file.buffer = dados;
        req.file.mimetype = 'image/webp';
        req.file.size = dados.length;

        return next();

    } catch (erro) {
        console.error('Erro ao processar imagem:', erro);

        return res.status(400).json({
            mensagem: 'A imagem enviada é inválida ou não suportada.'
        });
    }
};