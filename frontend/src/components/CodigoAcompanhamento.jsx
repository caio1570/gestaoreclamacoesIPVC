import {
  useEffect,
  useState
} from 'react'


// Copia para a área de transferência. Se a API moderna não existir
// (http fora de localhost) ou for recusada pelo browser, usa o método
// antigo com um campo de texto escondido.
const copiarTexto = async (texto) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto)

      return
    } catch {
      // continua para o método alternativo
    }
  }

  const campo = document.createElement('textarea')

  campo.value = texto
  campo.setAttribute('readonly', '')
  campo.style.position = 'fixed'
  campo.style.opacity = '0'

  document.body.appendChild(campo)
  campo.select()

  const copiou = document.execCommand('copy')

  document.body.removeChild(campo)

  if (!copiou) {
    throw new Error('Não foi possível copiar.')
  }
}


const CodigoAcompanhamento = ({
  codigo,
  aviso
}) => {
  // 'copiado' | 'erro' | null
  const [estadoCopia, setEstadoCopia] = useState(null)


  // A mensagem desaparece passados alguns segundos.
  useEffect(() => {
    if (!estadoCopia) {
      return
    }

    const temporizador = setTimeout(
      () => setEstadoCopia(null),
      2500
    )

    return () => clearTimeout(temporizador)
  }, [estadoCopia])


  const handleCopiar = async () => {
    try {
      await copiarTexto(codigo)

      setEstadoCopia('copiado')
    } catch {
      setEstadoCopia('erro')
    }
  }


  return (
    <div className="tracking-code">

      <strong>
        Código de acompanhamento
      </strong>

      {aviso && (
        <p className="codigo-aviso">
          {aviso}
        </p>
      )}

      <div className="codigo-linha">

        <span>
          {codigo}
        </span>

        <button
          type="button"
          onClick={handleCopiar}
        >
          Copiar código
        </button>

      </div>

      {estadoCopia === 'copiado' && (
        <small
          className="codigo-copiado"
          role="status"
        >
          Código copiado!
        </small>
      )}

      {estadoCopia === 'erro' && (
        <small
          className="erro-form"
          role="alert"
        >
          Não foi possível copiar. Selecione o código e
          copie-o manualmente.
        </small>
      )}

    </div>
  )
}

export default CodigoAcompanhamento
