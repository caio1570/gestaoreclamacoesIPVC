import express from 'express';

import {
    criarSugestao,
    listarSugestoes,
    obterSugestao,
    obterSugestaoPorCodigo,
    atualizarEstadoSugestao,
    adicionarRespostaSugestao
} from '../controller/sugestao.controller.js';

import { verificarToken } from '../midleware/auth.middleware.js';
import { verificarPermissao } from '../midleware/verificarPermissao.js';
import upload from '../midleware/upload.middleware.js';
import { validarImagem } from '../midleware/validarImagem.js';

const router = express.Router();

router.post('/', verificarToken, upload.single('imagem'), validarImagem, criarSugestao);

router.get('/', verificarToken, listarSugestoes);

router.get('/acompanhar/:codigo', verificarToken, obterSugestaoPorCodigo);

router.get('/:id', verificarToken, obterSugestao);

router.patch('/:id/estado', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), atualizarEstadoSugestao);

router.post('/:id/respostas', verificarToken, verificarPermissao('Administrador', 'Direção', 'Presidência'), adicionarRespostaSugestao);

export default router;