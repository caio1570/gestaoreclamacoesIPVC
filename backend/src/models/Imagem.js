import mongoose from 'mongoose';

// As imagens ficam na base de dados: em alojamentos como o Vercel a pasta
// do servidor apaga-se a cada reinício.
const imagemSchema = new mongoose.Schema({

    nome: {
        type: String,
        required: true,
        unique: true
    },

    dados: {
        type: Buffer,
        required: true
    }

}, {
    timestamps: true
});

const Imagem = mongoose.model('Imagem', imagemSchema);

export default Imagem;
