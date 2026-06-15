<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'
import { money } from '../format'
import Toast from '../components/Toast.vue'
import { Pencil } from 'lucide-vue-next'
import BaseModal from '../components/BaseModal.vue'

const balance = ref(0)
const transactions = ref([])
const page = ref(1)
const lastPage = ref(1)
const toast = ref(null)
const sale = ref({ amount: '', commission: '', note: '' })
const settle = ref({ amount: '', note: '' })

// Kuhariri
const editing = ref(null)
const editForm = ref({ amount: '', commission: '', note: '' })

// Cash utakayompa mteja = kiasi analipia − faida yako
const cashToGive = computed(() => {
  const amount = Number(sale.value.amount) || 0
  const profit = Number(sale.value.commission) || 0
  return amount - profit
})

async function loadData() {
  const dash = await api.get('/dashboard')
  balance.value = dash.data.lipa_namba_balance

  const txns = await api.get('/transactions', {
    params: {
      types: 'lipa_sale,lipa_settlement',
      per_page: 5,
      page: page.value,
    },
  })
  transactions.value = txns.data.data
  lastPage.value = txns.data.last_page
}

function nextPage() {
  if (page.value < lastPage.value) {
    page.value++
    loadData()
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--
    loadData()
  }
}

async function recordSale() {
  if (!sale.value.amount || sale.value.amount <= 0) {
    toast.value.notify('Weka kiasi sahihi', 'error')
    return
  }
  try {
    await api.post('/transactions', {
      type: 'lipa_sale',
      amount: Number(sale.value.amount),
      commission: Number(sale.value.commission) || 0,
      note: sale.value.note,
    })
    sale.value = { amount: '', commission: '', note: '' }
    loadData()
    toast.value.notify('Mauzo yamerekodiwa ✓')
  } catch (e) {
    toast.value.notify(e.response?.data?.message || 'Kuna tatizo.', 'error')
  }
}

async function recordSettlement() {
  if (!settle.value.amount || settle.value.amount <= 0) {
    toast.value.notify('Weka kiasi sahihi', 'error')
    return
  }
  try {
    await api.post('/transactions', {
      type: 'lipa_settlement',
      amount: Number(settle.value.amount),
      note: settle.value.note,
    })
    settle.value = { amount: '', note: '' }
    loadData()
    toast.value.notify('Settlement imerekodiwa ✓')
  } catch (e) {
    toast.value.notify(e.response?.data?.message || 'Kuna tatizo.', 'error')
  }
}

// ─── Kuhariri ───
function startEdit(t) {
  editing.value = t
  editForm.value = {
    amount: t.amount,
    commission: t.commission,
    note: t.note || '',
  }
}

async function saveEdit() {
  if (!editForm.value.amount || editForm.value.amount <= 0) {
    toast.value.notify('Weka kiasi sahihi', 'error')
    return
  }
  try {
    await api.put(`/transactions/${editing.value.id}`, {
      type: editing.value.type,
      amount: Number(editForm.value.amount),
      commission: Number(editForm.value.commission) || 0,
      note: editForm.value.note,
    })
    editing.value = null
    loadData()
    toast.value.notify('Muamala umesasishwa ✓')
  } catch (e) {
    toast.value.notify(e.response?.data?.message || 'Kuna tatizo.', 'error')
  }
}

function cancelEdit() {
  editing.value = null
}

onMounted(loadData)
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-emerald-600 mb-6">Lipa Namba</h1>

    <!-- Kadi ya salio -->
    <div class="bg-white p-6 rounded-2xl shadow-sm mb-6 max-w-sm">
      <p class="text-xs uppercase text-slate-400 font-medium">Salio la Lipa Namba</p>
      <p class="text-3xl font-bold text-black-600 mt-2">{{ money(balance) }}</p>
      <p class="text-xs text-slate-400 mt-1">TZS (kabla ya settlement)</p>
    </div>

    <!-- Fomu mbili: mauzo + settlement -->
    <div class="grid lg:grid-cols-2 gap-4 mb-6">

      <!-- Mauzo -->
      <div class="bg-white p-5 rounded-2xl shadow-sm">
        <p class="text-sm font-semibold text-slate-700 mb-1">Mauzo ya Lipa Namba</p>
        <p class="text-xs text-slate-400 mb-4">Mteja analipia, unampa cash. Faida = tofauti.</p>

        <label class="text-xs font-medium text-slate-500">Kiasi mteja analipia (TZS)</label>
        <input v-model="sale.amount" type="number" placeholder="mf. 10500"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

        <label class="text-xs font-medium text-slate-500">Faida yako (TZS)</label>
        <input v-model="sale.commission" type="number" placeholder="mf. 500"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

        <!-- Cash ya kumpa mteja (inajihesabu yenyewe) -->
        <div v-if="cashToGive > 0" class="bg-emerald-50 rounded-xl px-3 py-2.5 mb-3">
          <span class="text-xs text-emerald-700">Mpe mteja cash: </span>
          <span class="text-sm font-bold text-emerald-700">{{ money(cashToGive) }} TZS</span>
        </div>

        <label class="text-xs font-medium text-slate-500">Maelezo (hiari)</label>
        <input v-model="sale.note" type="text" placeholder="jina la mteja"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500" />

        <button @click="recordSale"
                class="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500">
          Rekodi Mauzo
        </button>
      </div>

      <!-- Settlement -->
      <div class="bg-white p-5 rounded-2xl shadow-sm">
        <p class="text-sm font-semibold text-slate-700 mb-1">Settlement (Kutoa Benki)</p>
        <p class="text-xs text-slate-400 mb-4">Toa pesa Lipa Namba kwenda cash/benki.</p>

        <label class="text-xs font-medium text-slate-500">Kiasi (TZS)</label>
        <input v-model="settle.amount" type="number" placeholder="mf. 10000"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

        <label class="text-xs font-medium text-slate-500">Maelezo (hiari)</label>
        <input v-model="settle.note" type="text" placeholder="mf. CRDB"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500" />

        <button @click="recordSettlement"
                class="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500">
          Rekodi Settlement
        </button>
      </div>
    </div>

    <!-- Historia -->
    <h2 class="text-sm font-semibold text-slate-700 mb-3">Historia</h2>
    <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
      <p v-if="transactions.length === 0" class="text-center text-slate-400 py-10">
        Hakuna miamala bado.
      </p>
      <div
          v-for="t in transactions"
          :key="t.id"
          class="flex items-center justify-between px-5 py-3 border-b border-slate-50 last:border-0"
      >
        <div>
          <span
              class="text-xs font-semibold px-2 py-0.5 rounded-full"
              :class="t.type === 'lipa_sale' ? 'bg-emerald-50 text-emerald-700' : 'bg-purple-50 text-purple-700'"
          >
            {{ t.type === 'lipa_sale' ? 'Mauzo' : 'Settlement' }}
          </span>
          <span v-if="t.note" class="block text-xs text-slate-400 mt-1">{{ t.note }}</span>
        </div>
        <div class="flex items-center gap-3">
          <div class="text-right">
            <p class="font-semibold text-slate-800 tabular-nums">{{ money(t.amount) }}</p>
            <p v-if="t.commission > 0" class="text-xs text-amber-600">faida {{ money(t.commission) }}</p>
          </div>
          <button @click="startEdit(t)" class="text-slate-400 hover:text-emerald-600 p-1.5 rounded-lg hover:bg-emerald-50">
            <Pencil class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
    <!-- Vifungo vya kurasa -->
    <div v-if="lastPage > 1" class="flex items-center justify-between mt-4">
      <button
          @click="prevPage"
          :disabled="page === 1"
          class="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        ← Iliyopita
      </button>

      <span class="text-sm text-slate-500">Ukurasa {{ page }} / {{ lastPage }}</span>

      <button
          @click="nextPage"
          :disabled="page === lastPage"
          class="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Inayofuata →
      </button>
    </div>
    <!-- Modal ya kuhariri -->
    <BaseModal :show="!!editing" title="Hariri Muamala wa Lipa Namba" @close="cancelEdit">
      <div v-if="editing">
        <p class="text-xs text-slate-400 mb-4">
          {{ editing.type === 'lipa_sale' ? 'Mauzo ya Lipa Namba' : 'Settlement (Kutoa Benki)' }}
        </p>

        <label class="text-xs font-medium text-slate-500">Kiasi (TZS)</label>
        <input v-model="editForm.amount" type="number"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

        <!-- Faida — kwa mauzo tu -->
        <div v-if="editing.type === 'lipa_sale'">
          <label class="text-xs font-medium text-slate-500">Faida yako (TZS)</label>
          <input v-model="editForm.commission" type="number"
                 class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />
        </div>

        <label class="text-xs font-medium text-slate-500">Maelezo (hiari)</label>
        <input v-model="editForm.note" type="text"
               class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500" />

        <div class="flex gap-2">
          <button @click="cancelEdit"
                  class="flex-1 border border-slate-200 text-slate-600 font-semibold py-2.5 rounded-xl hover:bg-slate-50">
            Ghairi
          </button>
          <button @click="saveEdit"
                  class="flex-1 bg-emerald-600 text-white font-semibold py-2.5 rounded-xl hover:bg-emerald-500">
            Hifadhi
          </button>
        </div>
      </div>
    </BaseModal>
    <Toast ref="toast" />
  </div>
</template>