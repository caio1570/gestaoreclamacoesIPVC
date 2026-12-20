import {
  useCallback,
  useState
} from 'react'

import {
  Link,
  useNavigate,
  useParams
} from 'react-router-dom'

import { ESTADOS_POR_TIPO } from '../data/options'

import {
  getCurrentUser,
  getOcorrenciaById,
  procurarPorCodigo,
  updateEstadoOcorrencia,
  addRespostaOcorrencia,
  isAdministracao
} from '../utils/storage'

import useCarregarDados
  from '../hooks/useCarregarDados'

import {
  Carregamento,
  ErroPedido
} from '../components/EstadoPedido'

import ImagemOcorrencia
  from '../components/ImagemOcorrencia'

import CodigoAcompanhamento
  from '../components/CodigoAcompanhamento'

import { TextoPrioridade }
  from '../components/ColunasPrioridade'


const formatarData = (data) => {
  return new Date(data).toLocaleString(
    'pt-PT'
  )
}


const OcorrenciaDetalhe = () => {
  // /ocorrencias/:tipo/:id  (tipo = reclamacoes | sugestoes)
  // /acompanhar/:codigo     (anónimas, por qualquer utilizador com o código)
  const { tipo, id, codigo } = useParams()

  const navigate = useNavigate()

  const utilizador = getCurrentUser()


  const carregar = useCallback(
    () => codigo
      ? procurarPorCodigo(codigo)
      : getOcorrenciaById(tipo, id),
    [tipo, id, codigo]
  )

  const {
    dados: ocorrencia,
    setDados: setOcorrencia,
    aCarregar,
    erro,
    recarregar
  } = useCarregarDados(carregar)


  // Estado escolhido no select, associado à ocorrência a que pertence.
  const [escolhaEstado, setEscolhaEstado] =
    useState(null)

  const [resposta, setResposta] =
    useState('')

  const [aGuardar, setAGuardar] =
    useState(false)

  const [erroAcao, setErroAcao] =
    useState('')


  const podeGerir = isAdministracao(utilizador)

  const paginaInicial = podeGerir
    ? '/admin'
    : '/home'

  const estadosPossiveis =
    ESTADOS_POR_TIPO[ocorrencia?.tipo] ?? []


  const novoEstado =
    escolhaEstado &&
    escolhaEstado.id === ocorrencia?.id
      ? escolhaEstado.valor
      : ocorrencia?.estado ?? ''

  const setNovoEstado = (valor) => {
    setEscolhaEstado({
      id: ocorrencia.id,
      valor
    })
  }


  // Usa a ocorrência devolvida pela API; se não vier, volta a pedir.
  const aplicarAtualizacao = (atualizada) => {
    if (atualizada?.id) {
      setOcorrencia(atualizada)
    } else {
      recarregar()
    }
  }


  const alterarEstado = async () => {
    setErroAcao('')
    setAGuardar(true)

    try {
      const atualizada =
        await updateEstadoOcorrencia(
          ocorrencia.slug,
          ocorrencia.id,
          novoEstado
        )

      setEscolhaEstado(null)

      aplicarAtualizacao(atualizada)
    } catch (erroPedido) {
      setErroAcao(erroPedido.message)
    } finally {
      setAGuardar(false)
    }
  }


  const enviarResposta = async () => {
    if (!resposta.trim()) {
      return
    }


    setErroAcao('')
    setAGuardar(true)

    try {
      const atualizada =
        await addRespostaOcorrencia(
          ocorrencia.slug,
          ocorrencia.id,
          resposta.trim()
        )

      setResposta('')

      aplicarAtualizacao(atualizada)
    } catch (erroPedido) {
      setErroAcao(erroPedido.message)
    } finally {
      setAGuardar(false)
    }
  }


  const botaoVoltar = (
    <button
      className="home-button"
      onClick={() =>
        navigate(paginaInicial)
      }
    >
      Voltar
    </button>
  )


  if (aCarregar && !ocorrencia) {
    return (
      <div className="detalhe-page">

        <h1>Detalhes da Ocorrência</h1>

        <Carregamento texto="A carregar ocorrência..." />

      </div>
    )
  }


  if (erro?.status === 404) {
    return (
      <div className="detalhe-page">

        <h1>
          Ocorrência não encontrada
        </h1>

        {botaoVoltar}

      </div>
    )
  }


  if (erro || !ocorrencia) {
    return (
      <div className="detalhe-page">

        <h1>Detalhes da Ocorrência</h1>

        <ErroPedido
          erro={erro}
          onTentarNovamente={recarregar}
          tituloNaoEncontrado="Ocorrência não encontrada"
        />

        {botaoVoltar}

      </div>
    )
  }


  const respostas = ocorrencia.respostas ?? []
  const historico = ocorrencia.historico ?? []


  return (
    <div className="detalhe-page">

      <h1>Detalhes da Ocorrência</h1>


      <div className="detalhe-card">

        <h2>
          {ocorrencia.titulo}
        </h2>


        <div className="detalhe-grid">

          <p>
            <strong>ID:</strong>{' '}
            {ocorrencia.id}
          </p>

          <p>
            <strong>Tipo:</strong>{' '}
            {ocorrencia.tipo}
          </p>

          <p>
            <strong>Categoria:</strong>{' '}
            {ocorrencia.categoria}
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

          <p>
            <strong>Submissão:</strong>{' '}
            {ocorrencia.anonima
              ? 'Anónima'
              : 'Identificada'}
          </p>

          {/* Só nas identificadas: nas anónimas o backend não envia o autor. */}
          {/* O email institucional identifica o utilizador. Enquanto o
              backend não enviar o email dos outros utilizadores (populate),
              a administração vê o ID no lugar dele. */}
          {!ocorrencia.anonima && ocorrencia.autor && (
            <p className="id-utilizador">
              <strong>
                {ocorrencia.autorEmail
                  ? 'Email do utilizador:'
                  : 'ID do utilizador:'}
              </strong>{' '}
              {podeGerir
                ? (
                  <Link
                    to={`/admin/utilizadores/${ocorrencia.autor}`}
                  >
                    {ocorrencia.autorEmail ?? ocorrencia.autor}
                  </Link>
                )
                : ocorrencia.autorEmail ?? ocorrencia.autor}
            </p>
          )}

          <p>
            <strong>Data:</strong>{' '}
            {formatarData(
              ocorrencia.dataSubmissao
            )}
          </p>

        </div>


        <div className="descricao-detalhe">

          <strong>Descrição</strong>

          <p>
            {ocorrencia.descricao}
          </p>

        </div>


        {ocorrencia.imagemNome && (

          <div className="descricao-detalhe">

            <strong>
              Imagem anexada
            </strong>

            <ImagemOcorrencia
              nome={ocorrencia.imagemNome}
            />

          </div>

        )}


        {/* O código é público: qualquer pessoa com ele pode acompanhar a ocorrência. */}
        {ocorrencia.codigoAcompanhamento && (

          <CodigoAcompanhamento
            codigo={ocorrencia.codigoAcompanhamento}
          />

        )}

      </div>


      <div className="detalhe-card">

        <h2>Respostas</h2>


        {respostas.length === 0 ? (

          <p>
            Ainda não existem respostas.
          </p>

        ) : (

          respostas.map(
            (item, index) => (

              <div
                className="resposta-item"
                key={item.id ?? index}
              >

                <strong>
                  {item.utilizador}
                </strong>

                <p>
                  {item.texto}
                </p>

                <small>
                  {formatarData(
                    item.data
                  )}
                </small>

              </div>

            )
          )

        )}

      </div>


      <div className="detalhe-card">

        <h2>Histórico de estados</h2>


        {historico.map(
          (item, index) => (

            <div
              className="historico-item"
              key={index}
            >

              <strong>
                {item.estado}
              </strong>

              <span>
                {formatarData(item.data)}
              </span>

              <small>
                Alterado por {item.utilizador}
              </small>

            </div>

          )
        )}

      </div>


      {podeGerir && (

        <div className="detalhe-card admin-actions">

          <h2>
            Gestão da ocorrência
          </h2>


          <label>
            Alterar estado
          </label>

          <select
            value={novoEstado}
            onChange={(e) =>
              setNovoEstado(
                e.target.value
              )
            }
            disabled={aGuardar}
          >

            {estadosPossiveis.map((estado) => (

              <option
                value={estado}
                key={estado}
              >
                {estado}
              </option>

            ))}

          </select>


          <button
            onClick={alterarEstado}
            disabled={aGuardar}
          >
            Atualizar estado
          </button>


          <label>
            Responder à ocorrência
          </label>

          <textarea
            placeholder="Escreva a resposta..."
            value={resposta}
            onChange={(e) =>
              setResposta(e.target.value)
            }
            disabled={aGuardar}
          />


          <button
            onClick={enviarResposta}
            disabled={aGuardar}
          >
            {aGuardar
              ? 'A guardar...'
              : 'Enviar resposta'}
          </button>


          {erroAcao && (
            <p
              className="erro-form"
              role="alert"
            >
              {erroAcao}
            </p>
          )}

        </div>

      )}


      <div className="form-buttons">

        <button
          className="secondary-action"
          onClick={() =>
            navigate(-1)
          }
        >
          Voltar
        </button>


        <button
          onClick={() =>
            navigate(paginaInicial)
          }
        >
          Página inicial
        </button>

      </div>

    </div>
  )
}

export default OcorrenciaDetalhe
