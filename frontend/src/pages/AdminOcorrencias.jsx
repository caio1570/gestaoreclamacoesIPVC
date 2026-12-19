import { useNavigate } from 'react-router-dom'

import {
  getOcorrencias,
  caminhoDetalhe
} from '../utils/storage'

import useCarregarDados
  from '../hooks/useCarregarDados'

import ColunasPrioridade, {
  TextoPrioridade
} from '../components/ColunasPrioridade'

import {
  Carregamento,
  ErroPedido
} from '../components/EstadoPedido'


const AdminOcorrencias = () => {
  const navigate = useNavigate()


  const {
    dados: ocorrencias,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(getOcorrencias)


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
            Ainda não existem ocorrências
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
                <strong>
                  Tipo:
                </strong>{' '}
                {ocorrencia.tipo}
              </p>


              <p>
                <strong>
                  Prioridade:
                </strong>{' '}
                <TextoPrioridade
                  prioridade={ocorrencia.prioridade}
                />
              </p>


              <p>
                <strong>
                  Estado:
                </strong>{' '}
                {ocorrencia.estado}
              </p>


              <p>
                <strong>
                  Destino:
                </strong>{' '}
                {ocorrencia.escola}
              </p>


              <p>
                <strong>
                  Identificação:
                </strong>{' '}
                {ocorrencia.anonima
                  ? 'Anónima'
                  : 'Identificada'}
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
        Gestão de Ocorrências
      </h1>


      <button
        className="voltar-button"
        onClick={() =>
          navigate('/admin')
        }
      >
        Voltar
      </button>


      {renderConteudo()}

    </div>
  )
}

export default AdminOcorrencias
