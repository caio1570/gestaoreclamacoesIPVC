export const TIPOS = [
  'Sugestão',
  'Reclamação'
]

export const CATEGORIAS = [
  'Instalações',
  'Equipamentos',
  'Serviços',
  'Ensino',
  'Outros'
]

export const PRIORIDADES = [
  'Baixa',
  'Média',
  'Alta'
]

export const ESCOLAS = [
  'Todo o UniPVC',
  'Escola Superior de Tecnologia e Gestão',
  'Escola Superior de Educação',
  'Escola Superior de Saúde',
  'Escola Superior de Ciências Empresariais',
  'Escola Superior Agrária',
  'Escola Superior de Desporto e Lazer'
]

// Estados aceites pelo backend, por tipo de ocorrência.
export const ESTADOS_POR_TIPO = {
  'Reclamação': [
    'Submetida',
    'Em análise',
    'Resolvida',
    'Rejeitada'
  ],

  'Sugestão': [
    'Submetida',
    'Em análise',
    'Aceite',
    'Rejeitada'
  ]
}

// Todos os estados possíveis (para o gráfico).
export const ESTADOS = [
  'Submetida',
  'Em análise',
  'Resolvida',
  'Aceite',
  'Rejeitada'
]
