export const Carregamento = ({
  texto = 'A carregar...'
}) => (
  <div
    className="empty-card"
    role="status"
  >
    <p>{texto}</p>
  </div>
)


export const ErroPedido = ({
  erro,
  onTentarNovamente,
  tituloNaoEncontrado = 'Não encontrado'
}) => {
  const naoEncontrado = erro?.status === 404

  return (
    <div
      className="empty-card"
      role="alert"
    >
      <h3>
        {naoEncontrado
          ? tituloNaoEncontrado
          : 'Não foi possível carregar os dados'}
      </h3>

      <p className="erro-form">
        {erro?.message}
      </p>

      {onTentarNovamente && (
        <button
          className="home-button"
          onClick={onTentarNovamente}
        >
          Tentar novamente
        </button>
      )}
    </div>
  )
}
