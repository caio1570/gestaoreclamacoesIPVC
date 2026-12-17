import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

export const validarImagem = async (req, res, next) => {
    if (!req.file) {
        return next();
    }

    const caminhoOriginal = req.file.path;
    const nomeFinal = path.parse(req.file.filename).name + '.webp';
    const caminhoFinal = path.join(req.file.destination, nomeFinal);
    const caminhoTemporario = caminhoFinal + '.tmp';

    try {
        const imagem = sharp(caminhoOriginal, {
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

        await imagem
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
            .toFile(caminhoTemporario);

        await fs.unlink(caminhoOriginal);

        await fs.rename(caminhoTemporario, caminhoFinal);

        req.file.filename = nomeFinal;
        req.file.path = caminhoFinal;
        req.file.mimetype = 'image/webp';
        req.file.size = (await fs.stat(caminhoFinal)).size;

        return next();

    } catch (erro) {
        await Promise.allSettled([
            fs.unlink(caminhoOriginal),
            fs.unlink(caminhoTemporario),
            fs.unlink(caminhoFinal)
        ]);

        console.error('Erro ao processar imagem:', erro);

        return res.status(400).json({
            mensagem: 'A imagem enviada é inválida ou não suportada.'
        });
    }
};