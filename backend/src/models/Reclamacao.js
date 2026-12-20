import mongoose from 'mongoose';
import { CATEGORIAS, ESCOLAS } from './opcoes.js';

const reclamacaoSchema = new mongoose.Schema({

    titulo: {
        type: String,
        required: true,
        trim: true
    },

    descricao: {
        type: String,
        required: true,
        trim: true
    },

    tipo: {
        type: String,
        default: 'Reclamação',
        enum: ['Reclamação']
    },

    categoria: {
        type: String,
        enum: CATEGORIAS,
        required: true
    },

    prioridade: {
        type: String,
        enum: ['Baixa', 'Média', 'Alta'],
        default: 'Baixa'
    },

    escola: {
        type: String,
        enum: ESCOLAS,
        required: true
    },

    anonima: {
        type: Boolean,
        default: false
    },

    imagemNome: {
        type: String,
        default: null
    },

    autor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        // Obrigatório só nas identificadas: as anónimas não guardam o autor.
        required: function () {
            return !this.anonima;
        }
    },

    codigoAcompanhamento: {
        type: String,
        default: null
    },

    estado: {
        type: String,
        enum: ['Submetida', 'Em análise', 'Resolvida', 'Rejeitada'],
        default: 'Submetida'
    },

    dataSubmissao: {
        type: Date,
        default: Date.now
    },

    respostas: [{
        texto: {
            type: String,
            required: true
        },
        utilizador: {
            type: String,
            required: true
        },
        data: {
            type: Date,
            default: Date.now
        }
    }],

    historico: [{
        estado: {
            type: String,
            required: true
        },
        data: {
            type: Date,
            default: Date.now
        },
        utilizador: {
            type: String,
            required: true
        }
    }]

}, {
    timestamps: true
});

reclamacaoSchema.index(
    { codigoAcompanhamento: 1 },
    {
        unique: true,
        partialFilterExpression: {
            codigoAcompanhamento: { $type: 'string' }
        }
    }
);

const Reclamacao = mongoose.model('Reclamacao', reclamacaoSchema);

export default Reclamacao;