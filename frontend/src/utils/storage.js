import {
  request,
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

const caminho = (id) =>
  `/api/ocorrencias/${encodeURIComponent(id)}`


// Administração recebe todas; utilizador comum só as suas.
export const getOcorrencias = async () => {
  const dados = await request('/api/ocorrencias')

  return Array.isArray(dados) ? dados : []
}


// O backend já filtra pelo utilizador do token.
export const getOcorrenciasDoUtilizador = getOcorrencias


export const getOcorrenciaById = (id) =>
  request(caminho(id))


export const getOcorrenciaPorCodigo = (codigo) =>
  request(
    `/api/ocorrencias/acompanhar/${encodeURIComponent(codigo)}`,
    { auth: false }
  )


export const addOcorrencia = (dados) =>
  request('/api/ocorrencias', {
    method: 'POST',
    body: {
      titulo: dados.titulo,
      descricao: dados.descricao,
      tipo: dados.tipo,
      categoria: dados.categoria,
      prioridade: dados.prioridade,
      escola: dados.escola,
      anonima: dados.anonima,
      imagemNome: dados.imagemNome || null
    }
  })


export const updateEstadoOcorrencia = (id, estado) =>
  request(`${caminho(id)}/estado`, {
    method: 'PATCH',
    body: { estado }
  })


export const addRespostaOcorrencia = (id, texto) =>
  request(`${caminho(id)}/respostas`, {
    method: 'POST',
    body: { texto }
  })
