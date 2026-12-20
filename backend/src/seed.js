import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/database.js';
import User from './models/User.js';

const seed = async () => {
    try {
        await connectDB();

        const password = await bcrypt.hash('Teste123!', 10);

        const utilizadores = [
            {
                nome: 'Aluno Teste',
                email: 'aluno@ipvc.pt',
                password,
                tipo: 'Aluno'
            },
            {
                nome: 'Administrador Teste',
                email: 'admin@ipvc.pt',
                password,
                tipo: 'Administrador'
            },
            {
                nome: 'Direção Teste',
                email: 'direcao@ipvc.pt',
                password,
                tipo: 'Direção'
            },
            {
                nome: 'Presidência Teste',
                email: 'presidencia@ipvc.pt',
                password,
                tipo: 'Presidência'
            },
            {
                nome: 'Aluno Teste 2',
                email: 'aluno2@ipvc.pt',
                password,
                tipo: 'Aluno'
            },
            {
                nome: 'Professor Teste',
                email: 'professor@ipvc.pt',
                password,
                tipo: 'Professor'
            },
            {
                nome: 'Funcionário Teste',
                email: 'funcionario@ipvc.pt',
                password,
                tipo: 'Funcionário'
            }
        ];

        for (const utilizador of utilizadores) {
            await User.updateOne(
                { email: utilizador.email },
                { $setOnInsert: utilizador },
                { upsert: true }
            );
        }

        console.log('Utilizadores de teste criados com sucesso!');

    } catch (erro) {
        console.error('Erro ao criar utilizadores:', erro);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seed();