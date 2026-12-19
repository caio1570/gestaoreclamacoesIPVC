import User from '../models/User.js';
import mongoose from 'mongoose';

export const obterUtilizador = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensagem: 'ID de utilizador inválido.'
            });
        }

        const utilizador = await User.findById(id)
            .select('_id nome email tipo');

        if (!utilizador) {
            return res.status(404).json({
                mensagem: 'Utilizador não encontrado.'
            });
        }

        return res.status(200).json(utilizador);

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar utilizador.'
        });
    }
};