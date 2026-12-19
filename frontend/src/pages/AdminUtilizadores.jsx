import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  getUtilizadoresComOcorrencias
} from '../utils/storage'

import useCarregarDados
  from '../hooks/useCarregarDados'

import {
  Carregamento,
  ErroPedido
} from '../components/EstadoPedido'


const AdminUtilizadores = () => {
  const navigate = useNavigate()

  const [pesquisa, setPesquisa] = useState('')


  const {
    dados: utilizadores,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(
    getUtilizadoresComOcorrencias
  )


  const renderConteudo = () => {
    if (aCarregar) {
      return (
        <Carregamento texto="A carregar utilizadores..." />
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

    const termo = pesquisa.trim().toLowerCase()

    const encontrados = utilizadores.filter(
      (u) => u.id.toLowerCase().includes(termo)
    )

    if (encontrados.length === 0) {
      return (
        <div className="empty-card">

          <h3>
            {termo
              ? 'Nenhum utilizador com este ID'
              : 'Ainda não existem ocorrências identificadas'}
          </h3>

        </div>
      )
    }

    return (
      <div className="lista-utilizadores">

        {encontrados.map((utilizador) => (

          <button
            type="button"
            className="utilizador-item"
            key={utilizador.id}
            onClick={() =>
              navigate(
                `/admin/utilizadores/${utilizador.id}`
              )
            }
          >

            <code>
              {utilizador.id}
            </code>

            <small>
              {utilizador.total === 1
                ? '1 ocorrência'
                : `${utilizador.total} ocorrências`}
            </small>

          </button>

        ))}

      </div>
    )
  }


  return (
    <div className="minhas-ocorrencias">

      <h1>
        Utilizadores
      </h1>


      <button
        className="voltar-button"
        onClick={() =>
          navigate('/admin')
        }
      >
        Voltar
      </button>


      <div className="pesquisa-utilizadores">

        <label htmlFor="pesquisa-id">
          Pesquisar pelo ID do utilizador
        </label>

        <input
          id="pesquisa-id"
          type="search"
          placeholder="Ex.: 6b25c066f8cde7cb28701..."
          value={pesquisa}
          onChange={(e) =>
            setPesquisa(e.target.value)
          }
          autoComplete="off"
        />

      </div>


      <p className="nota-utilizadores">
        Aparecem os utilizadores com pelo menos uma
        ocorrência identificada. As ocorrências anónimas
        não estão associadas a nenhum utilizador.
      </p>


      {renderConteudo()}

    </div>
  )
}

export default AdminUtilizadores
