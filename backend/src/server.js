import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import sugestaoRoutes from './routes/sugestao.routes.js';
import reclamacaoRoutes from './routes/reclamacao.routes.js';
import imagemRoutes from './routes/imagem.routes.js';
import multer from 'multer';

const app = express();

app.use(cors());
app.use(express.json());


app.get('/health', (req, res) => {
    res.json({ mensagem: 'Backend a funcionar!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/sugestoes', sugestaoRoutes);
app.use('/api/reclamacoes', reclamacaoRoutes);
app.use('/api/imagens', imagemRoutes);

app.use((erro, req, res, next) => {
    if (res.headersSent) {
        return next(erro);
    }

    if (erro instanceof multer.MulterError) {
        if (erro.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                mensagem: 'A imagem não pode ultrapassar 4 MB.'
            });
        }

        if (erro.code === 'LIMIT_UNEXPECTED_FILE' || erro.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                mensagem: 'Apenas é permitido enviar uma imagem no campo imagem.'
            });
        }

        return res.status(400).json({
            mensagem: 'Erro no carregamento da imagem.'
        });
    }

    if (erro.message === 'Apenas são permitidas imagens JPEG, PNG e WebP.') {
        return res.status(400).json({
            mensagem: erro.message
        });
    }

    console.error(erro);

    return res.status(500).json({
        mensagem: 'Erro interno do servidor.'
    });
});

const PORT = process.env.PORT || 3000;

connectDB();

// No Vercel é ele que recebe os pedidos e os entrega à app exportada.
if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Servidor iniciado na porta ${PORT}`);
    });
}

export default app;
