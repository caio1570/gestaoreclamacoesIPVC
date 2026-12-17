import { useNavigate } from 'react-router-dom'
import GraficoEstados from '../components/GraficoEstados'


import {
  clearCurrentUser,
  getCurrentUser,
  getOcorrencias
} from '../utils/storage'

import useCarregarDados
  from '../hooks/useCarregarDados'

import {
  Carregamento,
  ErroPedido
} from '../components/EstadoPedido'


const contarPorEstado = (ocorrencias) =>
  ocorrencias.reduce((contagens, o) => {
    contagens[o.estado] =
      (contagens[o.estado] ?? 0) + 1

    return contagens
  }, {})


const AdminDashboard = () => {
  const navigate = useNavigate()

  const utilizador = getCurrentUser()


  const {
    dados,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(getOcorrencias)

  const ocorrencias = dados ?? []

  const contagens = contarPorEstado(ocorrencias)


  const submetidas =
    contagens['Submetida'] ?? 0


  const emTratamento =
    (contagens['Em análise'] ?? 0) +
    (contagens['Em tratamento'] ?? 0)


  const resolvidas =
    (contagens['Resolvida'] ?? 0) +
    (contagens['Encerrada'] ?? 0)


  const logout = () => {
    clearCurrentUser()

    navigate('/login')
  }


  const renderEstatisticas = () => {
    if (aCarregar) {
      return (
        <Carregamento texto="A carregar estatísticas..." />
      )
    }

    if (erro) {
      return (
        <ErroPedido
          erro={erro}
          onTentarNovamente={recarregar}
        />
      )
    }

    return (
      <>
        <div className="admin-stats">

          <div className="admin-stat-card">

            <strong>
              {ocorrencias.length}
            </strong>

            <span>
              Total de ocorrências
            </span>

          </div>


          <div className="admin-stat-card">

            <strong>
              {submetidas}
            </strong>

            <span>
              Submetidas
            </span>

          </div>


          <div className="admin-stat-card">

            <strong>
              {emTratamento}
            </strong>

            <span>
              Em tratamento
            </span>

          </div>


          <div className="admin-stat-card">

            <strong>
              {resolvidas}
            </strong>

            <span>
              Resolvidas / encerradas
            </span>

          </div>

        </div>


        <GraficoEstados contagens={contagens} />
      </>
    )
  }


  return (
    <div className="admin-page">

      <header className="home-header">
<title>Dashboard</title>
        <span>
          Painel de Administração
        </span>

        <div className="header-actions">

          <span className="header-user">
            {utilizador?.nome}
          </span>

          <button
            className="logout-button"
            onClick={logout}
          >
            Terminar sessão
          </button>

        </div>

      </header>


      <main className="admin-content">

        <h1>
          Bem-vindo, {utilizador?.nome}
        </h1>

        <p>
          Tipo de utilizador:{' '}
          <strong>
            {utilizador?.tipo}
          </strong>
        </p>


        {renderEstatisticas()}


        <div className="admin-options">

          <div className="home-card">

            <h3>
              Gerir ocorrências
            </h3>

            <p>
              Consulte, responda e altere o
              estado das ocorrências.
            </p>

            <button
              className="home-button"
              onClick={() =>
                navigate(
                  '/admin/ocorrencias'
                )
              }
            >
              Ver ocorrências
            </button>

          </div>

        </div>

      </main>

    </div>
  )
}

export default AdminDashboard
