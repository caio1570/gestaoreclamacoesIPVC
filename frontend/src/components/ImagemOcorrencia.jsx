import {
  useEffect,
  useState
} from 'react'

import { getImagemOcorrencia } from '../utils/storage'


// A API exige o token para servir a imagem, por isso é pedida com fetch
// e mostrada a partir de um URL local (blob:).
const ImagemOcorrencia = ({ nome }) => {
  const [resultado, setResultado] = useState({
    nome: null,
    url: null,
    erro: null
  })


  useEffect(() => {
    let ativo = true
    let url = null

    getImagemOcorrencia(nome)
      .then((blob) => {
        url = URL.createObjectURL(blob)

        if (ativo) {
          setResultado({ nome, url, erro: null })
        } else {
          URL.revokeObjectURL(url)
        }
      })
      .catch((erro) => {
        if (ativo) {
          setResultado({ nome, url: null, erro })
        }
      })

    return () => {
      ativo = false

      if (url) {
        URL.revokeObjectURL(url)
      }
    }
  }, [nome])


  if (resultado.nome !== nome) {
    return <p>A carregar imagem...</p>
  }

  if (resultado.erro) {
    return (
      <p className="erro-form">
        Não foi possível carregar a imagem.
      </p>
    )
  }

  return (
    <img
      src={resultado.url}
      alt="Imagem anexada à ocorrência"
      className="imagem-ocorrencia"
    />
  )
}

export default ImagemOcorrencia
