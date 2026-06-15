<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import { money } from '../format'
import TrendChart from '../components/TrendChart.vue'
const report = ref(null)
const period = ref('siku')

const periods = [
  { key: 'siku',  label: 'Siku' },
  { key: 'wiki',  label: 'Wiki' },
  { key: 'mwezi', label: 'Mwezi' },
  { key: 'mwaka', label: 'Mwaka' },
]

async function loadReport() {
  const response = await api.get('/reports/daily', { params: { period: period.value } })
  report.value = response.data
}

function changePeriod(key) {
  period.value = key
  loadReport()
}

onMounted(loadReport)
</script>

<template>
  <div>
    <!-- Kichwa + vichujio -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-emerald-600">Ripoti</h1>
      <div class="flex gap-1 bg-white p-1 rounded-xl border border-slate-200">
        <button
            v-for="p in periods"
            :key="p.key"
            @click="changePeriod(p.key)"
            :class="[
            'px-3 py-1.5 rounded-lg text-sm font-medium transition',
            period === p.key
              ? 'bg-emerald-600 text-white'
              : 'text-slate-500 hover:bg-slate-50',
          ]"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <!-- Kadi za muhtasari -->
    <!-- Onyesha pale TU report ipo -->
    <div v-if="report">
      <!-- Kadi za muhtasari -->
      <div class="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Kamishini</p>
          <p class="text-2xl font-bold text-amber-500 mt-2">{{ money(report.total_commission) }}</p>
          <p class="text-xs text-slate-400 mt-1">TZS</p>
        </div>
        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Miamala</p>
          <p class="text-2xl font-bold text-slate-700 mt-2">{{ report.total_count }}</p>
          <p class="text-xs text-slate-400 mt-1">jumla</p>
        </div>
        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Aina za miamala</p>
          <p class="text-2xl font-bold text-sky-600 mt-2">{{ report.by_type.length }}</p>
          <p class="text-xs text-slate-400 mt-1">tofauti</p>
        </div>
      </div>

      <!-- Graph -->
      <TrendChart :trend="report.trend" />

      <!-- Mchanganuo kwa aina -->
      <p class="text-sm font-semibold text-slate-700 mt-8 mb-3">Mchanganuo kwa aina</p>
      <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div
            v-for="item in report.by_type"
            :key="item.type"
            class="flex items-center justify-between px-5 py-3 border-b border-slate-50 last:border-0"
        >
          <div class="flex items-center gap-3">
            <span class="text-sm font-medium text-slate-700">{{ item.label }}</span>
            <span class="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{{ item.count }}</span>
          </div>
          <span class="text-sm font-semibold text-slate-800 tabular-nums">{{ money(item.amount) }}</span>
        </div>
      </div>
    </div>

    <p v-else class="text-slate-400">Inapakia...</p>
  </div>
</template>