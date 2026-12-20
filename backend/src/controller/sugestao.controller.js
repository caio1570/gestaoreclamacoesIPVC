import Sugestao from '../models/Sugestao.js';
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

const formatarSugestao = (sugestao) => {
    const dados = sugestao.toObject();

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

export const criarSugestao = async (req, res) => {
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

        const sugestao = await Sugestao.create({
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
            mensagem: 'Sugestão submetida com sucesso!',
            sugestao: formatarSugestao(sugestao),
            codigoAcompanhamento: codigo
        });

    } catch (erro) {
        await eliminarImagem(req.file);

        console.error(erro);

        if (erro.name === 'ValidationError') {
            return res.status(400).json({
                mensagem: 'Dados da sugestão inválidos.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao criar sugestão.'
        });
    }
};

export const listarSugestoes = async (req, res) => {
    try {
        const filtro = isResponsavel(req.utilizador)
            ? {}
            : { autor: req.utilizador._id };

        const sugestoes = await Sugestao.find(filtro)
            .sort({ createdAt: -1 })
            .populate('autor', 'nome email');

        return res.status(200).json({
            sugestoes: sugestoes.map(formatarSugestao)
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar sugestões.'
        });
    }
};

export const obterSugestao = async (req, res) => {
    try {
        const filtro = {
            _id: req.params.id
        };

        if (!isResponsavel(req.utilizador)) {
            filtro.autor = req.utilizador._id;
        }

        const sugestao = await Sugestao.findOne(filtro).populate('autor', 'nome email');

        if (!sugestao) {
            return res.status(404).json({
                mensagem: 'Sugestão não encontrada.'
            });
        }

        return res.status(200).json({
            sugestao: formatarSugestao(sugestao)
        });

    } catch (erro) {
        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de sugestão inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao consultar sugestão.'
        });
    }
};

// Qualquer utilizador com sessão iniciada pode acompanhar uma anónima com o código.
export const obterSugestaoPorCodigo = async (req, res) => {
    try {
        const sugestao = await Sugestao.findOne({
            anonima: true,
            codigoAcompanhamento: String(req.params.codigo).trim().toUpperCase()
        });

        if (!sugestao) {
            return res.status(404).json({
                mensagem: 'Não foi encontrada nenhuma ocorrência com este código.'
            });
        }

        return res.status(200).json({
            sugestao: formatarSugestao(sugestao)
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao consultar sugestão.'
        });
    }
};

export const atualizarEstadoSugestao = async (req, res) => {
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
            'Aceite',
            'Rejeitada'
        ];

        if (!estadosPermitidos.includes(estado)) {
            return res.status(400).json({
                mensagem: 'Estado inválido.'
            });
        }

        const sugestao = await Sugestao.findById(req.params.id);

        if (!sugestao) {
            return res.status(404).json({
                mensagem: 'Sugestão não encontrada.'
            });
        }

        sugestao.estado = estado;

        sugestao.historico.push({
            estado,
            data: new Date(),
            utilizador: req.utilizador.nome
        });

        await sugestao.save();
        await sugestao.populate('autor', 'nome email');

        return res.status(200).json({
            mensagem: 'Estado atualizado com sucesso!',
            sugestao: formatarSugestao(sugestao)
        });

    } catch (erro) {
        console.error(erro);

        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de sugestão inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao atualizar estado.'
        });
    }
};

export const adicionarRespostaSugestao = async (req, res) => {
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

        const sugestao = await Sugestao.findById(req.params.id);

        if (!sugestao) {
            return res.status(404).json({
                mensagem: 'Sugestão não encontrada.'
            });
        }

        sugestao.respostas.push({
            texto: texto.trim(),
            utilizador: req.utilizador.nome,
            data: new Date()
        });

        await sugestao.save();
        await sugestao.populate('autor', 'nome email');

        return res.status(201).json({
            mensagem: 'Resposta adicionada com sucesso!',
            sugestao: formatarSugestao(sugestao)
        });

    } catch (erro) {
        console.error(erro);

        if (erro.name === 'CastError') {
            return res.status(400).json({
                mensagem: 'ID de sugestão inválido.'
            });
        }

        return res.status(500).json({
            mensagem: 'Erro ao adicionar resposta.'
        });
    }
};