import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const verificarToken = async (req, res, next) => {
    try {
      
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                mensagem: 'Acesso não autorizado.'
            });
        }

        const token = authHeader.split(' ')[1];


        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

       
        const utilizador = await User.findById(decoded.id);

        if (!utilizador) {
            return res.status(401).json({
                mensagem: 'Utilizador não encontrado.'
            });
        }

     
        req.utilizador = utilizador;

        next();

    } catch (erro) {
        return res.status(401).json({
            mensagem: 'Token inválido ou expirado.'
        });
    }
};
