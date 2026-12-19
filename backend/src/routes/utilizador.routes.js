import express from 'express';
import { obterUtilizador } from '../controller/utilizador.controller.js';
import { verificarToken } from '../midleware/auth.middleware.js';
import { verificarPermissao } from '../midleware/verificarPermissao.js';

const router = express.Router();

router.get(
    '/:id',
    verificarToken,
    verificarPermissao('Administrador'),
    obterUtilizador
);

export default router;