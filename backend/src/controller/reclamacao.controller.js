import Reclamacao from '../models/Reclamacao.js';


const gerarCodigoAcompanhamento = () => {
    return 'AN-' + Date.now().toString(36).toUpperCase();
};


export const criarReclamacao = async (req, res) => {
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

        const reclamacao = await Reclamacao.create({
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

        const dados = reclamacao.toObject();

        delete dados.autor;

        return res.status(201).json({
            mensagem: 'Reclamação submetida com sucesso!',
            reclamacao: dados,
            codigoAcompanhamento: codigo
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao criar reclamação.'
        });
    }
};


export const listarReclamacoes = async (req, res) => {
    try {
        const reclamacoes = await Reclamacao.find({
            autor: req.utilizador._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            reclamacoes: reclamacoes.map(r => {
                const dados = r.toObject();

                if (dados.anonima) {
                    delete dados.autor;
                }

                return dados;
            })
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
        const reclamacao = await Reclamacao.findOne({
            _id: req.params.id,
            autor: req.utilizador._id
        });

        if (!reclamacao) {
            return res.status(404).json({
                mensagem: 'Reclamação não encontrada.'
            });
        }

        const dados = reclamacao.toObject();

        if (dados.anonima) {
            delete dados.autor;
        }

        return res.status(200).json({
            reclamacao: dados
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


export const atualizarEstadoReclamacao = async (req, res) => {
    try {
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

        return res.status(200).json({
            mensagem: 'Estado atualizado com sucesso!',
            reclamacao
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao atualizar estado.'
        });
    }
};

export const adicionarRespostaReclamacao = async (req, res) => {
    try {
        const { texto } = req.body;

        if (!texto || !texto.trim()) {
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

        return res.status(201).json({
            mensagem: 'Resposta adicionada com sucesso!',
            reclamacao
        });

    } catch (erro) {
        console.error(erro);

        return res.status(500).json({
            mensagem: 'Erro ao adicionar resposta.'
        });
    }
};
