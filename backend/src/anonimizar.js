// Correr uma vez (node src/anonimizar.js): apaga o autor das ocorrências
// anónimas criadas antes de o backend deixar de o guardar. Não se pode desfazer.
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/database.js';
import Reclamacao from './models/Reclamacao.js';
import Sugestao from './models/Sugestao.js';

const anonimizar = async () => {
    try {
        await connectDB();

        for (const Modelo of [Reclamacao, Sugestao]) {
            const resultado = await Modelo.updateMany(
                { anonima: true, autor: { $exists: true } },
                { $unset: { autor: 1 } }
            );

            console.log(`${Modelo.modelName}: ${resultado.modifiedCount} anónimas sem autor.`);
        }

    } catch (erro) {
        console.error('Erro ao anonimizar:', erro);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

anonimizar();
