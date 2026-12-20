import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { procurarPorCodigo } from '../utils/storage'


const AcompanharOcorrencia = () => {
  const navigate = useNavigate()

  const [codigo, setCodigo] = useState('')
  const [aProcurar, setAProcurar] = useState(false)
  const [erro, setErro] = useState('')


  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!codigo.trim()) {
      setErro('Introduza o código de acompanhamento.')

      return
    }


    setErro('')
    setAProcurar(true)

    try {
      // Confirma que o código existe antes de abrir o detalhe.
      const ocorrencia = await procurarPorCodigo(codigo)

      navigate(
        `/acompanhar/${encodeURIComponent(ocorrencia.codigoAcompanhamento)}`
      )
    } catch (erroPedido) {
      setErro(erroPedido.message)
      setAProcurar(false)
    }
  }


  return (
    <div className="nova-ocorrencia">

      <h1>Acompanhar ocorrência anónima</h1>


      <form
        className="ocorrencia-form"
        onSubmit={handleSubmit}
      >

        <p>
          Introduza o código de acompanhamento que
          recebeu ao submeter a ocorrência anónima.
        </p>


        <label htmlFor="codigo-acompanhamento">
          Código de acompanhamento
        </label>

        <input
          id="codigo-acompanhamento"
          type="text"
          placeholder="Ex.: AN-5B71670358..."
          value={codigo}
          onChange={(e) =>
            setCodigo(e.target.value)
          }
          autoComplete="off"
        />


        {erro && (
          <p
            className="erro-form"
            role="alert"
          >
            {erro}
          </p>
        )}


        <div className="form-buttons">

          <button
            type="button"
            className="secondary-action"
            onClick={() =>
              navigate('/home')
            }
          >
            Voltar
          </button>


          <button
            type="submit"
            disabled={aProcurar}
          >
            {aProcurar
              ? 'A procurar...'
              : 'Consultar'}
          </button>

        </div>

      </form>

    </div>
  )
}

export default AcompanharOcorrencia
