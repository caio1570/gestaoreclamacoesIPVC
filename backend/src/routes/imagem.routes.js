import express from 'express';
import { obterImagem } from '../controller/imagem.controller.js';
import { verificarToken } from '../midleware/auth.middleware.js';

const router = express.Router();

router.get('/:nome', verificarToken, obterImagem);

export default router;