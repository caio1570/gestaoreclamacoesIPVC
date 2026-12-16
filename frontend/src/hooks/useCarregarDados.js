import {
  useCallback,
  useEffect,
  useState
} from 'react'


/**
 * Executa `carregar` (função assíncrona) e expõe o estado do pedido.
 * `carregar` deve ser estável (definida fora do componente ou com useCallback).
 */
const useCarregarDados = (carregar) => {
  const [tentativa, setTentativa] = useState(0)

  // Guarda a que pedido pertence o resultado, para derivar o "a carregar".
  const [resultado, setResultado] = useState({
    carregar: null,
    tentativa: -1,
    dados: null,
    erro: null
  })


  useEffect(() => {
    let ativo = true

    carregar()
      .then((dados) => {
        if (ativo) {
          setResultado({
            carregar,
            tentativa,
            dados,
            erro: null
          })
        }
      })
      .catch((erro) => {
        if (ativo) {
          setResultado({
            carregar,
            tentativa,
            dados: null,
            erro
          })
        }
      })

    return () => {
      ativo = false
    }
  }, [carregar, tentativa])


  const recarregar = useCallback(() => {
    setTentativa((valor) => valor + 1)
  }, [])


  const setDados = useCallback((dados) => {
    setResultado((anterior) => ({
      ...anterior,
      dados
    }))
  }, [])


  const mesmoRecurso = resultado.carregar === carregar

  const aCarregar =
    !mesmoRecurso ||
    resultado.tentativa !== tentativa


  return {
    // Ao recarregar o mesmo recurso, mantém os dados anteriores visíveis.
    dados: mesmoRecurso ? resultado.dados : null,
    setDados,
    aCarregar,
    erro: aCarregar ? null : resultado.erro,
    recarregar
  }
}

export default useCarregarDados
