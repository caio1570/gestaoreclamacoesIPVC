// Organiza as ocorrências em 3 colunas, da prioridade mais alta para a
// mais baixa. Dentro de cada coluna mantém-se a ordem recebida (mais
// recentes primeiro).

const COLUNAS = [
  'Alta',
  'Média',
  'Baixa'
]


// Classe CSS com a cor de cada prioridade (alta: vermelho,
// média: amarelo, baixa: verde).
const classePrioridade = (prioridade) => {
  if (prioridade === 'Alta') {
    return 'prioridade-alta'
  }

  if (prioridade === 'Média') {
    return 'prioridade-media'
  }

  return 'prioridade-baixa'
}


// Texto da prioridade já com a cor certa, para usar nos cartões.
export const TextoPrioridade = ({ prioridade }) => (
  <span className={classePrioridade(prioridade)}>
    {prioridade}
  </span>
)


const ColunasPrioridade = ({
  ocorrencias,
  renderCartao
}) => {
  return (
    <div className="colunas-prioridade">

      {COLUNAS.map((prioridade) => {
        // Sem prioridade conta como Baixa (é o valor por omissão do backend).
        const daColuna = ocorrencias.filter(
          (o) => (o.prioridade || 'Baixa') === prioridade
        )

        return (
          <section
            className="coluna-prioridade"
            key={prioridade}
          >

            <h2 className={classePrioridade(prioridade)}>
              Prioridade {prioridade.toLowerCase()}
              <span className="coluna-contagem">
                {daColuna.length}
              </span>
            </h2>

            {daColuna.length === 0
              ? (
                <p className="coluna-vazia">
                  Sem ocorrências.
                </p>
              )
              : daColuna.map(renderCartao)}

          </section>
        )
      })}

    </div>
  )
}

export default ColunasPrioridade
