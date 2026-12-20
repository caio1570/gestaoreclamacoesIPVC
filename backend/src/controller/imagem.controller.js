import Reclamacao from '../models/Reclamacao.js';
import Sugestao from '../models/Sugestao.js';
import path from 'node:path';
import fs from 'node:fs/promises';

const tiposResponsaveis = [
    'Administrador',
    'Direção',
    'Presidência'
];

export const obterImagem = async (req, res) => {
    try {
        const { nome } = req.params;

        if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.webp$/i.test(nome)) {
            return res.status(400).json({
                mensagem: 'Nome de imagem inválido.'
            });
        }

        const filtro = {
            imagemNome: nome
        };

        // As imagens das anónimas são visíveis a quem tem o código: os nomes são UUID
        // aleatórios e só são revelados junto com a ocorrência.
        if (!tiposResponsaveis.includes(req.utilizador.tipo)) {
            filtro.$or = [
                { autor: req.utilizador._id },
                { anonima: true }
            ];
        }

        const ocorrencia =
            await Reclamacao.findOne(filtro) ||
            await Sugestao.findOne(filtro);

        if (!ocorrencia) {
            return res.status(404).json({
                mensagem: 'Imagem não encontrada.'
            });
        }

        const caminhoImagem = path.resolve('uploads', nome);

        try {
            await fs.access(caminhoImagem);
        } catch {
            return res.status(404).json({
                mensagem: 'Imagem não encontrada.'
            });
        }

        res.setHeader('Cache-Control', 'private, no-store');
        res.setHeader('X-Content-Type-Options', 'nosniff');

        return res.sendFile(caminhoImagem);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar imagem.'
        });
    }
};