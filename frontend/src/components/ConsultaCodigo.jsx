import { useState } from 'react'
import { useNavigate } from 'react-router-dom'


const ConsultaCodigo = () => {
  const navigate = useNavigate()

  const [codigo, setCodigo] = useState('')


  const handleSubmit = (e) => {
    e.preventDefault()

    const codigoLimpo = codigo.trim()

    if (!codigoLimpo) {
      return
    }

    setCodigo('')

    navigate(
      `/acompanhar/${encodeURIComponent(codigoLimpo)}`
    )
  }


  return (
    <div className="detalhe-card">

      <h2>
        Consultar ocorrência anónima
      </h2>


      <form
        className="ocorrencia-form"
        onSubmit={handleSubmit}
      >

        <label htmlFor="codigo-acompanhamento">
          Código de acompanhamento
        </label>

        <input
          id="codigo-acompanhamento"
          type="text"
          placeholder="Ex.: AN-XXXXXX"
          value={codigo}
          onChange={(e) =>
            setCodigo(e.target.value)
          }
          required
        />

        <button type="submit">
          Consultar
        </button>

      </form>

    </div>
  )
}

export default ConsultaCodigo
