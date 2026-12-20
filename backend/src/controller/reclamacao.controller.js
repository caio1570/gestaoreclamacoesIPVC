import Reclamacao from '../models/Reclamacao.js';
import { randomBytes } from 'node:crypto';
import Imagem from '../models/Imagem.js';

const gerarCodigoAcompanhamento = () => {
    return 'AN-' + randomBytes(12).toString('hex').toUpperCase();
};

const tiposResponsaveis = [
    'Administrador',
    'Direção',
    'Presidência'
];

const isResponsavel = (utilizador) => {
    return tiposResponsaveis.includes(utilizador.tipo);
};

const formatarReclamacao = (reclamacao) => {
    const dados = reclamacao.toObject();

    if (dados.anonima) {
        delete dados.autor;
    }

    return dados;
};

const eliminarImagem = async (ficheiro) => {
    if (ficheiro) {
        try {
            await Imagem.deleteOne({ nome: ficheiro.filename });
        } catch (erro) {
            console.error('Erro ao eliminar imagem:', erro);
        }
    }
};

export const criarReclamacao = async (req, res) => {
    try {
        const {
            titulo,
            descricao,
            categoria,
            prioridade,
            escola,
            anonima = false
        } = req.body;

        if (!titulo || !descricao || !categoria || !escola) {
            await eliminarImagem(req.file);

            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        if (![true, false, 'true', 'false'].includes(anonima)) {
            await eliminarImagem(req.file);

            return res.status(400).json({
                mensagem: 'O campo anonima deve ser verdadeiro ou falso.'
            });
        }

        const anonimaConvertida = anonima === true || anonima === 'true';

        const data = new Date();

        const codigo = anonimaConvertida
            ? gerarCodigoAcompanhamento()
            : null;

        const reclamacao = await Reclamacao.create({
            titulo,
            descricao,
            categoria,
            prioridade,
            escola,
            anonima: anonimaConvertida,
            imagemNome: req.file ? req.file.filename : null,
            // Nas anónimas não se guarda o autor: ninguém, nem a administração, sabe quem foi.
            autor: anonimaConvertida ? undefined : req.utilizador._id,
            codigoAcompanhamento: codigo,
            estado: 'Submetida',
            dataSubmissao: data,
            historico: [{
                estado: 'Submetida',
                data,
                utilizador: 'Sistema'
            }]
        });

        return res.status(201).json({
            mensagem: 'Reclamação submetida com sucesso!',
            reclamacao: formatarReclamacao(reclamacao),
            codigoAcompanhamento: codigo
        });

    } catch (erro) {
        await eliminarImagem(req.file);

        console.error(erro);

        if (erro.name === 'ValidationError') {
            return res.status(400).json({
                mensagem: 'Dados da reclamação inválidos.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao criar reclamação.'
        });
    }
};

export const listarReclamacoes = async (req, res) => {
    try {
        const filtro = isResponsavel(req.utilizador)
            ? {}
            : { autor: req.utilizador._id };

        const reclamacoes = await Reclamacao.find(filtro)
            .sort({ createdAt: -1 })
            .populate('autor', 'nome email');

        return res.status(200).json({
            reclamacoes: reclamacoes.map(formatarReclamacao)
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar reclamações.'
        });
    }
};

export const obterReclamacao = async (req, res) => {
    try {
        const filtro = {
            _id: req.params.id
        };

        if (!isResponsavel(req.utilizador)) {
            filtro.autor = req.utilizador._id;
        }

        const reclamacao = await Reclamacao.findOne(filtro).populate('autor', 'nome email');

        if (!reclamacao) {
            return res.status(404).json({
                mensagem: 'Reclamação não encontrada.'
            });
        }

        return res.status(200).json({
            reclamacao: formatarReclamacao(reclamacao)
        });

    } catch (erro) {
        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de reclamação inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao consultar reclamação.'
        });
    }
};

// Qualquer utilizador com sessão iniciada pode acompanhar uma anónima com o código.
export const obterReclamacaoPorCodigo = async (req, res) => {
    try {
        const reclamacao = await Reclamacao.findOne({
            anonima: true,
            codigoAcompanhamento: String(req.params.codigo).trim().toUpperCase()
        });

        if (!reclamacao) {
            return res.status(404).json({
                mensagem: 'Não foi encontrada nenhuma ocorrência com este código.'
            });
        }

        return res.status(200).json({
            reclamacao: formatarReclamacao(reclamacao)
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar reclamação.'
        });
    }
};

export const atualizarEstadoReclamacao = async (req, res) => {
    try {
        if (!isResponsavel(req.utilizador)) {
            return res.status(403).json({
                mensagem: 'Não tem permissões para realizar esta operação.'
            });
        }

        const { estado } = req.body;

        const estadosPermitidos = [
            'Submetida',
            'Em análise',
            'Resolvida',
            'Rejeitada'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensagem: 'Estado inválido.'
            });
        }

        const reclamacao = await Reclamacao.findById(req.params.id);

        if (!reclamacao) {
            return res.status(404).json({
                mensagem: 'Reclamação não encontrada.'
            });
        }

        reclamacao.estado = estado;

        reclamacao.historico.push({
            estado,
            data: new Date(),
            utilizador: req.utilizador.nome
        });

        await reclamacao.save();
        await reclamacao.populate('autor', 'nome email');

        return res.status(200).json({
            mensagem: 'Estado atualizado com sucesso!',
            reclamacao: formatarReclamacao(reclamacao)
        });

    } catch (erro) {
        console.error(erro);

        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de reclamação inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao atualizar estado.'
        });
    }
};

export const adicionarRespostaReclamacao = async (req, res) => {
    try {
        if (!isResponsavel(req.utilizador)) {
            return res.status(403).json({
                mensagem: 'Não tem permissões para realizar esta operação.'
            });
        }

        const { texto } = req.body;

        if (typeof texto !== 'string' || !texto.trim()) {
            return res.status(400).json({
                mensagem: 'A resposta não pode estar vazia.'
            });
        }

        const reclamacao = await Reclamacao.findById(req.params.id);

        if (!reclamacao) {
            return res.status(404).json({
                mensagem: 'Reclamação não encontrada.'
            });
        }

        reclamacao.respostas.push({
            texto: texto.trim(),
            utilizador: req.utilizador.nome,
            data: new Date()
        });

        await reclamacao.save();
        await reclamacao.populate('autor', 'nome email');

        return res.status(201).json({
            mensagem: 'Resposta adicionada com sucesso!',
            reclamacao: formatarReclamacao(reclamacao)
        });

    } catch (erro) {
        console.error(erro);

        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de reclamação inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao adicionar resposta.'
        });
    }
};
