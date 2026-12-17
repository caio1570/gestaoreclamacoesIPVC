import express from 'express';

import {
    criarSugestao,
    listarSugestoes,
    obterSugestao,
    atualizarEstadoSugestao,
    adicionarRespostaSugestao
} from '../controller/sugestao.controller.js';

import { verificarToken } from '../midleware/auth.middleware.js';
import { verificarPermissao } from '../midleware/verificarPermissao.js';

const router = express.Router();

router.post('/', verificarToken, criarSugestao);

router.get('/', verificarToken, listarSugestoes);

router.get('/:id', verificarToken, obterSugestao);

router.patch('/:id/estado', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), atualizarEstadoSugestao);

router.post('/:id/respostas', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), adicionarRespostaSugestao);

export default router;
