import Sugestao from '../models/Sugestao.js';

// Gerar código de acompanhamento
const gerarCodigoAcompanhamento = () => {
    return 'AN-' + Date.now().toString(36).toUpperCase();
};


export const criarSugestao = async (req, res) => {
    try {
        const {
            titulo,
            descricao,
            categoria,
            prioridade,
            escola,
            anonima,
            imagemNome
        } = req.body;

        if (!titulo || !descricao || !categoria || !escola) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        const data = new Date();

        const codigo = anonima
            ? gerarCodigoAcompanhamento()
            : null;

        const sugestao = await Sugestao.create({
            titulo,
            descricao,
            categoria,
            prioridade,
            escola,
            anonima: Boolean(anonima),
            imagemNome: imagemNome || null,
            autor: req.utilizador._id,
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
            sugestao: {
                ...sugestao.toObject(),
                autor: undefined
            },
            codigoAcompanhamento: codigo
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao criar sugestão.'
        });
    }
};


export const listarSugestoes = async (req, res) => {
    try {
        const sugestoes = await Sugestao.find({
            autor: req.utilizador._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            sugestoes: sugestoes.map(s => {
                const dados = s.toObject();

                if (dados.anonima) {
                    delete dados.autor;
                }

                return dados;
            })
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
        const sugestao = await Sugestao.findOne({
            _id: req.params.id,
            autor: req.utilizador._id
        });

        if (!sugestao) {
            return res.status(404).json({
                mensagem: 'Sugestão não encontrada.'
            });
        }

        const dados = sugestao.toObject();

        if (dados.anonima) {
            delete dados.autor;
        }

        return res.status(200).json({ sugestao: dados });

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


export const atualizarEstadoSugestao = async (req, res) => {
    try {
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

        return res.status(200).json({
            mensagem: 'Estado atualizado com sucesso!',
            sugestao
        });

    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao atualizar estado.'
        });
    }
};


export const adicionarRespostaSugestao = async (req, res) => {
    try {
        const { texto } = req.body;

        if (!texto || !texto.trim()) {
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

        return res.status(201).json({
            mensagem: 'Resposta adicionada com sucesso!',
            sugestao
        });

    } catch (erro) {
        return res.status(500).json({
            mensagem: 'Erro ao adicionar resposta.'
        });
    }
};
