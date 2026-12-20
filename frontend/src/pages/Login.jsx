import { useState } from 'react'
import {
  Navigate,
  useNavigate
} from 'react-router-dom'
import image from '../assets/logo-ipvc.png'


import {
  login,
  isAdministracao,
  getCurrentUser,
  getToken
} from '../utils/storage'


const Login = () => {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erro, setErro] = useState('')
  const [aCarregar, setACarregar] = useState(false)


  // Quem já tem sessão iniciada não precisa de ver o login.
  const utilizadorAtual = getCurrentUser()

  if (getToken() && utilizadorAtual && !aCarregar) {
    return (
      <Navigate
        to={
          isAdministracao(utilizadorAtual)
            ? '/admin'
            : '/home'
        }
        replace
      />
    )
  }


  const handleLogin = async (e) => {
    e.preventDefault()

    const emailNormalizado =
      email.trim().toLowerCase()


    // Igual à validação do backend (só emails @ipvc.pt).
    if (!emailNormalizado.endsWith('@ipvc.pt')) {
      setErro(
        'Utilize um email institucional do UniPVC.'
      )

      return
    }


    if (!password) {
      setErro('Introduza a palavra-passe.')

      return
    }


    setErro('')
    setACarregar(true)


    try {
      const utilizador = await login(
        emailNormalizado,
        password
      )

      navigate(
        isAdministracao(utilizador)
          ? '/admin'
          : '/home'
      )
    } catch (erroLogin) {
      setErro(erroLogin.message)
      setACarregar(false)
    }
  }


  return (
    <div className="login-page">

      <h1 className="titulo">
        UniPVC Reclamações e Sugestões
      </h1>




      <div className="logincard">

        <img
          src={image}
          alt="UniPVC – Universidade Politécnica de Viana do Castelo"
          className="login-logo"
        />

        <h2>Iniciar sessão</h2>

        <p className="login-description">
          Acesso exclusivo a utilizadores do UniPVC
        </p>


        <form
          className="form"
          onSubmit={handleLogin}
        >

          <label>Email institucional</label>

          <input
            type="email"
            placeholder="seunome@ipvc.pt"
            className="inputlogin"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />


          <label>Palavra-passe</label>

          <input
            type="password"
            placeholder="Insira a sua palavra-passe"
            className="inputlogin"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />


          {erro && (
            <p className="erro-form">
              {erro}
            </p>
          )}


          <button
            className="botaologin"
            type="submit"
            disabled={aCarregar}
          >
            {aCarregar
              ? 'A iniciar sessão...'
              : 'Iniciar sessão'}
          </button>

        </form>

      </div>

    </div>
  )
}

export default Login
