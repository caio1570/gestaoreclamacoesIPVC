import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js'

import { Bar } from 'react-chartjs-2'

import { ESTADOS } from '../data/options'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
)

// contagens: { 'Submetida': 3, 'Em análise': 1, ... }
const GraficoEstados = ({ contagens = {} }) => {

  const data = {
    labels: ESTADOS,

    datasets: [
      {
        label: 'Ocorrências',
        data: ESTADOS.map(
          (estado) => contagens[estado] ?? 0
        )
      }
    ]
  }

  const options = {
    scales: {
      y: {
        beginAtZero: true,
        ticks: { precision: 0 }
      }
    }
  }

  return (
    <div>
      <h3>Ocorrências por estado</h3>

      <Bar data={data} options={options} />
    </div>
  )
}

export default GraficoEstados
