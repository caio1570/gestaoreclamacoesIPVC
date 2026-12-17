import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import connectDB from './config/database.js';

import authRoutes from './routes/auth.routes.js';
import sugestaoRoutes from './routes/sugestao.routes.js';
import reclamacaoRoutes from './routes/reclamacao.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ mensagem: 'Backend a funcionar!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/sugestoes', sugestaoRoutes);
app.use('/api/reclamacoes', reclamacaoRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Servidor iniciado na porta ${PORT}`);
    });
};

startServer();
