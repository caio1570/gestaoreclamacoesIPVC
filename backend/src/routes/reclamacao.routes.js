import express from 'express';

import {
    criarReclamacao,
    listarReclamacoes,
    obterReclamacao,
    obterReclamacaoPorCodigo,
    atualizarEstadoReclamacao,
    adicionarRespostaReclamacao
} from '../controller/reclamacao.controller.js';

import { verificarToken } from '../midleware/auth.middleware.js';
import { verificarPermissao } from '../midleware/verificarPermissao.js';
import upload from '../midleware/upload.middleware.js';
import { validarImagem } from '../midleware/validarImagem.js';

const router = express.Router();

router.post('/', verificarToken, upload.single('imagem'), validarImagem, criarReclamacao);

router.get('/', verificarToken, listarReclamacoes);

router.get('/acompanhar/:codigo', verificarToken, obterReclamacaoPorCodigo);

router.get('/:id', verificarToken, obterReclamacao);

router.patch('/:id/estado', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), atualizarEstadoReclamacao);

router.post('/:id/respostas', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), adicionarRespostaReclamacao);

export default router;