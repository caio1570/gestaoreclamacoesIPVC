import {
  ApiError,
  request,
  requestBlob,
  getCurrentUser,
  setCurrentUser,
  setSession,
  clearSession
} from '../services/api'


export const ROLES_ADMINISTRACAO = [
  'Administrador',
  'Direção',
  'Presidência'
]


export const isAdministracao = (utilizador) =>
  ROLES_ADMINISTRACAO.includes(utilizador?.tipo)


// ---------- Sessão ----------

export { getCurrentUser, setCurrentUser }

export { getToken } from '../services/api'


export const clearCurrentUser = () => {
  clearSession()
}


export const login = async (email, password) => {
  const dados = await request('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false
  })

  setSession(dados.token, dados.utilizador)

  return dados.utilizador
}


// ---------- Ocorrências ----------
//
// O backend separa as ocorrências em duas coleções:
//   /api/reclamacoes  (respostas em { reclamacao } / { reclamacoes })
//   /api/sugestoes    (respostas em { sugestao } / { sugestoes })
// No frontend o "slug" do tipo também faz parte do URL: /ocorrencias/:tipo/:id

const RECURSOS = {
  reclamacoes: {
    tipo: 'Reclamação',
    um: 'reclamacao',
    varios: 'reclamacoes'
  },

  sugestoes: {
    tipo: 'Sugestão',
    um: 'sugestao',
    varios: 'sugestoes'
  }
}


export const slugDoTipo = (tipo) =>
  tipo === 'Sugestão' ? 'sugestoes' : 'reclamacoes'


export const isSlugValido = (slug) =>
  Object.hasOwn(RECURSOS, slug)


// Caminho da página de detalhe no frontend.
export const caminhoDetalhe = (ocorrencia) =>
  `/ocorrencias/${ocorrencia.slug}/${ocorrencia.id}`


// Converte o documento do Mongo para o formato usado pelas páginas.
// O autor pode vir só como ID (o que o backend envia hoje) ou como objeto
// { _id, nome, email } se o backend fizer populate('autor', 'nome email').
// Fica sempre `autor` = ID e, quando se sabe, `autorEmail`.
const normalizarAutor = (autor) => {
  if (!autor) {
    return { autor: null, autorEmail: null }
  }

  const id = typeof autor === 'object'
    ? String(autor._id ?? autor.id ?? '')
    : String(autor)

  let email = typeof autor === 'object'
    ? autor.email ?? null
    : null

  // Sem populate, ainda se sabe o email quando a ocorrência é de quem
  // tem a sessão iniciada (o login devolve o email).
  if (!email) {
    const utilizador = getCurrentUser()

    if (utilizador && String(utilizador.id) === id) {
      email = utilizador.email ?? null
    }
  }

  return { autor: id || null, autorEmail: email }
}


const normalizar = (slug, dados) => {
  if (!dados) {
    return null
  }

  return {
    ...dados,
    ...normalizarAutor(dados.autor),
    id: dados.id ?? dados._id,
    slug,
    tipo: dados.tipo ?? RECURSOS[slug].tipo,
    respostas: (dados.respostas ?? []).map((r) => ({
      ...r,
      id: r.id ?? r._id
    })),
    historico: dados.historico ?? []
  }
}


const caminhoApi = (slug, id = '') => {
  if (!isSlugValido(slug)) {
    throw new ApiError('Ocorrência não encontrada.', 404)
  }

  return id
    ? `/api/${slug}/${encodeURIComponent(id)}`
    : `/api/${slug}`
}


const listar = async (slug) => {
  const dados = await request(caminhoApi(slug))

  return (dados?.[RECURSOS[slug].varios] ?? []).map(
    (o) => normalizar(slug, o)
  )
}


// Administração recebe todas; utilizador comum só as suas (o backend filtra).
export const getOcorrencias = async () => {
  const [reclamacoes, sugestoes] = await Promise.all([
    listar('reclamacoes'),
    listar('sugestoes')
  ])

  return [...reclamacoes, ...sugestoes].sort(
    (a, b) =>
      new Date(b.dataSubmissao) - new Date(a.dataSubmissao)
  )
}


// Só as ocorrências identificadas submetidas pelo utilizador com sessão
// iniciada. As anónimas nunca aparecem aqui: só se chega a elas pelo
// código de acompanhamento.
// Para alunos o backend já filtra pelo autor; para a administração devolve
// todas, por isso filtra-se também pelo autor.
export const getOcorrenciasDoUtilizador = async () => {
  const ocorrencias = await getOcorrencias()
  const utilizador = getCurrentUser()

  const identificadas = ocorrencias.filter(
    (o) => !o.anonima
  )

  if (!isAdministracao(utilizador)) {
    return identificadas
  }

  return identificadas.filter(
    (o) => o.autor && o.autor === utilizador.id
  )
}


// ---- Utilizadores (só para a administração) ----
// O backend não tem rota de utilizadores, por isso a lista é montada a
// partir das ocorrências identificadas (nas anónimas o backend não envia
// o autor). Quem ainda não submeteu nenhuma ocorrência identificada não
// aparece.

const ocorrenciasIdentificadas = (ocorrencias) =>
  ocorrencias.filter(
    (o) => !o.anonima && o.autor
  )


// [{ id, total }] ordenado por número de ocorrências (mais primeiro).
export const getUtilizadoresComOcorrencias = async () => {
  const ocorrencias = await getOcorrencias()
  const totais = new Map()

  ocorrenciasIdentificadas(ocorrencias).forEach((o) => {
    totais.set(o.autor, (totais.get(o.autor) || 0) + 1)
  })

  return [...totais.entries()]
    .map(([id, total]) => ({ id, total }))
    .sort((a, b) => b.total - a.total)
}


// Ocorrências identificadas de um utilizador.
export const getOcorrenciasDoAutor = async (idAutor) => {
  const ocorrencias = await getOcorrencias()

  return ocorrenciasIdentificadas(ocorrencias).filter(
    (o) => o.autor === idAutor
  )
}


const normalizarCodigo = (codigo) =>
  String(codigo ?? '').trim().toUpperCase()


// Qualquer utilizador com sessão iniciada pode acompanhar uma anónima com o
// código, seja ou não o autor. O código não diz o tipo, por isso procura-se
// nas reclamações e nas sugestões.
export const procurarPorCodigo = async (codigo) => {
  const procurado = encodeURIComponent(normalizarCodigo(codigo))

  const procurarEm = async (slug) => {
    try {
      const dados = await request(`/api/${slug}/acompanhar/${procurado}`)

      return normalizar(slug, dados?.[RECURSOS[slug].um])
    } catch (erro) {
      if (erro.status === 404) {
        return null
      }

      throw erro
    }
  }

  const [reclamacao, sugestao] = await Promise.all([
    procurarEm('reclamacoes'),
    procurarEm('sugestoes')
  ])

  const encontrada = reclamacao ?? sugestao

  if (!encontrada) {
    throw new ApiError(
      'Não foi encontrada nenhuma ocorrência com este código.',
      404
    )
  }

  return encontrada
}


export const getOcorrenciaById = async (slug, id) => {
  try {
    const dados = await request(caminhoApi(slug, id))

    return normalizar(slug, dados?.[RECURSOS[slug].um])
  } catch (erro) {
    // O backend devolve 400 para ids mal formados: para o utilizador é "não encontrada".
    if (erro.status === 400) {
      throw new ApiError(erro.message, 404)
    }

    throw erro
  }
}


export const addOcorrencia = async (dados) => {
  const slug = slugDoTipo(dados.tipo)

  // multipart/form-data, para poder enviar a imagem no campo "imagem"
  const formulario = new FormData()

  formulario.append('titulo', dados.titulo)
  formulario.append('descricao', dados.descricao)
  formulario.append('categoria', dados.categoria)
  formulario.append('prioridade', dados.prioridade)
  formulario.append('escola', dados.escola)
  formulario.append('anonima', String(Boolean(dados.anonima)))

  if (dados.imagem) {
    formulario.append('imagem', dados.imagem)
  }

  const resposta = await request(caminhoApi(slug), {
    method: 'POST',
    body: formulario
  })

  return normalizar(slug, resposta?.[RECURSOS[slug].um])
}


export const updateEstadoOcorrencia = async (slug, id, estado) => {
  const resposta = await request(
    `${caminhoApi(slug, id)}/estado`,
    {
      method: 'PATCH',
      body: { estado }
    }
  )

  return normalizar(slug, resposta?.[RECURSOS[slug].um])
}


export const addRespostaOcorrencia = async (slug, id, texto) => {
  const resposta = await request(
    `${caminhoApi(slug, id)}/respostas`,
    {
      method: 'POST',
      body: { texto }
    }
  )

  return normalizar(slug, resposta?.[RECURSOS[slug].um])
}


// A imagem exige o token, por isso não pode ir diretamente num <img src>.
export const getImagemOcorrencia = (nome) =>
  requestBlob(`/api/imagens/${encodeURIComponent(nome)}`)
