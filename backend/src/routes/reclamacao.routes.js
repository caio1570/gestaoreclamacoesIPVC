import express from 'express';

import {
    criarReclamacao,
    listarReclamacoes,
    obterReclamacao,
    atualizarEstadoReclamacao,
    adicionarRespostaReclamacao
} from '../controller/reclamacao.controller.js';

import { verificarToken } from '../midleware/auth.middleware.js';
import { verificarPermissao } from '../midleware/verificarPermissao.js';

const router = express.Router();

router.post('/', verificarToken, criarReclamacao);

router.get('/', verificarToken, listarReclamacoes);

router.get('/:id', verificarToken, obterReclamacao);

router.patch('/:id/estado', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), atualizarEstadoReclamacao);

router.post('/:id/respostas', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), adicionarRespostaReclamacao);

export default router;
