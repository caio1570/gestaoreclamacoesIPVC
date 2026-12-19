import { useCallback } from 'react'

import {
  useNavigate,
  useParams
} from 'react-router-dom'

import {
  getOcorrenciasDoAutor,
  caminhoDetalhe
} from '../utils/storage'

import useCarregarDados
  from '../hooks/useCarregarDados'

import {
  Carregamento,
  ErroPedido
} from '../components/EstadoPedido'

import ColunasPrioridade, {
  TextoPrioridade
} from '../components/ColunasPrioridade'


// Ocorrências identificadas de um utilizador, vistas pela administração.
const AdminUtilizador = () => {
  const navigate = useNavigate()
  const { id } = useParams()


  const carregar = useCallback(
    () => getOcorrenciasDoAutor(id),
    [id]
  )

  const {
    dados: ocorrencias,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(carregar)


  const renderConteudo = () => {
    if (aCarregar) {
      return (
        <Carregamento texto="A carregar ocorrências..." />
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

    if (ocorrencias.length === 0) {
      return (
        <div className="empty-card">

          <h3>
            Este utilizador não tem ocorrências identificadas
          </h3>

        </div>
      )
    }

    return (
      <ColunasPrioridade
        ocorrencias={ocorrencias}
        renderCartao={(ocorrencia) => (

          <div
            className="ocorrencia-card"
            key={`${ocorrencia.slug}-${ocorrencia.id}`}
          >

            <h3>
              {ocorrencia.titulo}
            </h3>

            <p>
              <strong>Tipo:</strong>{' '}
              {ocorrencia.tipo}
            </p>

            <p>
              <strong>Prioridade:</strong>{' '}
              <TextoPrioridade
                prioridade={ocorrencia.prioridade}
              />
            </p>

            <p>
              <strong>Estado:</strong>{' '}
              {ocorrencia.estado}
            </p>

            <p>
              <strong>Destino:</strong>{' '}
              {ocorrencia.escola}
            </p>

            <button
              className="detalhes-button"
              onClick={() =>
                navigate(
                  caminhoDetalhe(ocorrencia)
                )
              }
            >
              Gerir ocorrência
            </button>

          </div>

        )}
      />
    )
  }


  return (
    <div className="minhas-ocorrencias">

      <h1>
        Ocorrências do utilizador
      </h1>


      <p className="nota-utilizadores id-utilizador id-utilizador-titulo">
        <strong>ID:</strong>{' '}
        <code>{id}</code>
      </p>


      <button
        className="voltar-button"
        onClick={() =>
          navigate('/admin/utilizadores')
        }
      >
        Voltar
      </button>


      {renderConteudo()}

    </div>
  )
}

export default AdminUtilizador
