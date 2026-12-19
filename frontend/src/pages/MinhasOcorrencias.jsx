import { useNavigate } from 'react-router-dom'

import {
  getOcorrenciasDoUtilizador,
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


const MinhasOcorrencias = () => {
  const navigate = useNavigate()


  const {
    dados: ocorrencias,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(
    getOcorrenciasDoUtilizador
  )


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

          <p>
            Quando submeter uma ocorrência,
            ela aparecerá aqui.
          </p>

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
                <strong>
                  Prioridade:
                </strong>{' '}
                <TextoPrioridade
                  prioridade={ocorrencia.prioridade}
                />
              </p>


              <p>
                <strong>Estado:</strong>{' '}
                {ocorrencia.estado}
              </p>


              <button
                className="detalhes-button"
                onClick={() =>
                  navigate(
                    caminhoDetalhe(ocorrencia)
                  )
                }
              >
                Ver detalhes
              </button>

            </div>

        )}
      />
    )
  }


  return (
    <div className="minhas-ocorrencias">

      <h1>Minhas Ocorrências</h1>


      <div className="page-actions">

        <button
          className="voltar-button"
          onClick={() =>
            navigate('/home')
          }
        >
          Voltar
        </button>


        <button
          className="home-button"
          onClick={() =>
            navigate('/ocorrencias/nova')
          }
        >
          Nova ocorrência
        </button>


        <button
          className="home-button"
          onClick={() =>
            navigate('/acompanhar')
          }
        >
          Consultar anónima por código
        </button>

      </div>


      <p className="nota-anonimas">
        As ocorrências anónimas não aparecem nesta
        lista. Consulte-as com o código de
        acompanhamento.
      </p>


      {renderConteudo()}

    </div>
  )
}

export default MinhasOcorrencias
