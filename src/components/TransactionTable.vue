<script setup>
import { Pencil } from 'lucide-vue-next'
import { money } from '../format'

defineProps({
  transactions: Array,
})

// Majina ya aina zote
const typeLabels = {
  weka:  'Kuweka pesa',
  toa:   'Kutoa pesa',
  vocha: 'Vocha',
  umeme: 'Umeme',
  float: 'Nunua Float',
  cash_in:  'Ongeza Cash',
  cash_out: 'Toa Cash',
  float_in:  'Ongeza Float',
  float_out: 'Punguza Float',
  lipa_sale:       'Lipa Namba',
  lipa_settlement: 'Settlement',
}

const typeColors = {
  weka:  'bg-emerald-50 text-emerald-700',
  toa:   'bg-sky-50 text-sky-700',
  vocha: 'bg-amber-50 text-amber-700',
  umeme: 'bg-violet-50 text-violet-700',
  float: 'bg-slate-100 text-slate-600',
  cash_in:  'bg-emerald-50 text-emerald-700',
  cash_out: 'bg-rose-50 text-rose-700',
  float_in:  'bg-sky-50 text-sky-700',
  float_out: 'bg-rose-50 text-rose-700',
  lipa_sale:       'bg-purple-50 text-purple-700',
  lipa_settlement: 'bg-purple-50 text-purple-700',
}

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const emit = defineEmits(['delete', 'edit'])
</script>

<template>
  <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
    <!-- Kama hakuna miamala -->
    <p v-if="!transactions || transactions.length === 0" class="text-center text-slate-400 py-10">
      Hakuna miamala bado.
    </p>

    <!-- Jedwali -->
    <table v-else class="w-full text-sm">
      <thead>
      <tr class="text-left text-xs uppercase text-slate-400 border-b border-slate-100">
        <th class="px-4 py-3">Muda</th>
        <th class="px-4 py-3">Aina</th>
        <th class="px-4 py-3">Mtandao / Mteja</th>
        <th class="px-4 py-3">Kiasi</th>
        <th class="px-4 py-3">Kamishini</th>
        <th class="px-4 py-3">Aliyerekodi</th>
        <th class="px-4 py-3 text-right">Action</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="t in transactions" :key="t.id" class="border-b border-slate-50">
        <td class="px-4 py-3 text-slate-400 whitespace-nowrap">{{ formatTime(t.created_at) }}</td>
        <td class="px-4 py-3">
          <span class="px-2 py-1 rounded-full text-xs font-semibold" :class="typeColors[t.type]">
            {{ typeLabels[t.type] }}
          </span>
        </td>
        <td class="px-4 py-3 text-slate-600">
          <!-- Mtandao (kwa miamala ya mtandao) au '—' -->
          <span>{{ t.network?.name || '-' }}</span>
          <!-- Jina la mteja / maelezo chini -->
          <span v-if="t.note" class="block text-xs text-slate-400">{{ t.note }}</span>
        </td>
        <td class="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">{{ money(t.amount) }}</td>
        <td class="px-4 py-3 font-semibold text-amber-600 whitespace-nowrap">{{ money(t.commission) }}</td>
        <td class="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
          {{ t.recorder?.name || '—' }}
        </td>
        <td class="px-4 py-3">
          <div class="flex items-center justify-end gap-2">
            <button
                @click="emit('edit', t)"
                class="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-semibold text-sky-700 border border-sky-200 rounded-lg hover:bg-sky-50 hover:border-sky-300 transition-all duration-200"
            >
              <Pencil class="w-4 h-4" />
              Edit
            </button>
          </div>
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>