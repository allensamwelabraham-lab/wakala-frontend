<script setup>
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  Title, Tooltip, Legend,
  LineElement, PointElement,
  CategoryScale, LinearScale,
} from 'chart.js'
import { computed } from 'vue'

// Sajili sehemu za Chart.js tunazohitaji
ChartJS.register(Title, Tooltip, Legend, LineElement, PointElement, CategoryScale, LinearScale)

const props = defineProps({
  trend: { type: Array, default: () => [] },
})

// Andaa data kwa ajili ya graph
const chartData = computed(() => ({
  labels: props.trend.map(t => t.date),
  datasets: [
    {
      label: 'Miamala',
      data: props.trend.map(t => t.count),
      borderColor: '#059669',
      backgroundColor: '#05966933',
      tension: 0.3,
      yAxisID: 'y',
    },
    {
      label: 'Kamishini (TZS)',
      data: props.trend.map(t => t.commission),
      borderColor: '#d97706',
      backgroundColor: '#d9770633',
      tension: 0.3,
      yAxisID: 'y1',
    },
  ],
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y:  { type: 'linear', position: 'left',  beginAtZero: true },
    y1: { type: 'linear', position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } },
  },
}
</script>

<template>
  <div class="bg-white p-5 rounded-2xl shadow-sm">
    <p class="text-sm font-semibold text-slate-700 mb-4">Mwenendo</p>
    <div style="height: 300px;">
      <Line v-if="trend.length" :data="chartData" :options="chartOptions" />
      <p v-else class="text-slate-400 text-center py-12">Hakuna data ya kuonyesha.</p>
    </div>
  </div>
</template>