const API_URL = (
  import.meta.env.VITE_API_URL ||
  'http://localhost:3000'
).replace(/\/+$/, '')

const TOKEN_KEY = 'unipvc_token'
const USER_KEY = 'unipvc_utilizador'


// Erro com o código HTTP, para as páginas distinguirem 404, 401, etc.
export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem)

    this.name = 'ApiError'
    this.status = status
  }
}


// ---------- Sessão ----------

const lerJson = (chave) => {
  const valor = localStorage.getItem(chave)

  if (!valor) {
    return null
  }

  try {
    return JSON.parse(valor)
  } catch {
    return null
  }
}


const tokenExpirado = (token) => {
  try {
    const payload = JSON.parse(
      atob(
        token
          .split('.')[1]
          .replace(/-/g, '+')
          .replace(/_/g, '/')
      )
    )

    return (
      typeof payload.exp === 'number' &&
      payload.exp * 1000 <= Date.now()
    )
  } catch {
    // Se não for possível ler o token, quem decide é o backend.
    return false
  }
}


export const getToken = () => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (!token) {
    return null
  }

  if (tokenExpirado(token)) {
    clearSession()

    return null
  }

  return token
}


export const getCurrentUser = () => lerJson(USER_KEY)


export const setCurrentUser = (utilizador) => {
  localStorage.setItem(
    USER_KEY,
    JSON.stringify(utilizador)
  )
}


export const setSession = (token, utilizador) => {
  localStorage.setItem(TOKEN_KEY, token)

  setCurrentUser(utilizador)
}


export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}


// ---------- Pedidos HTTP ----------

const redirecionarParaLogin = () => {
  clearSession()

  if (window.location.pathname !== '/login') {
    window.location.assign('/login')
  }
}


/**
 * Faz um pedido à API.
 *
 * options:
 *  - method: GET, POST, PATCH...
 *  - body: objeto que é enviado como JSON
 *  - auth: false para rotas públicas (por omissão envia o token)
 */
export const request = async (
  path,
  { method = 'GET', body, auth = true } = {}
) => {
  const headers = {
    Accept: 'application/json'
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const token = auth ? getToken() : null

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }


  let resposta

  try {
    resposta = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body:
        body !== undefined
          ? JSON.stringify(body)
          : undefined
    })
  } catch {
    throw new ApiError(
      'Não foi possível contactar o servidor. Verifique a ligação e tente novamente.',
      0
    )
  }


  let dados = null

  const texto = await resposta.text()

  if (texto) {
    try {
      dados = JSON.parse(texto)
    } catch {
      dados = null
    }
  }


  if (!resposta.ok) {
    if (resposta.status === 401 && auth) {
      redirecionarParaLogin()
    }

    throw new ApiError(
      dados?.mensagem ||
        'Ocorreu um erro inesperado. Tente novamente.',
      resposta.status
    )
  }

  return dados
}
