<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import { money } from '../format'
import TransactionTable from '../components/TransactionTable.vue'
import BaseModal from '../components/BaseModal.vue'
import TransactionForm from '../components/TransactionForm.vue'

const transactions = ref([])
const networks = ref([])
const loading = ref(false)
const editing = ref(null)

function startEdit(transaction) {
  editing.value = transaction
}

function onUpdated() {
  editing.value = null
  loadTransactions()
}

function onCancel() {
  editing.value = null
}
// Vichujio
const filterType = ref('')
const filterNetwork = ref('')
const dateFrom = ref('')
const dateTo = ref('')

// Pagination
const page = ref(1)
const lastPage = ref(1)
const total = ref(0)

// Aina zote (kwa dropdown)
const types = {
  weka: 'Kuweka pesa', toa: 'Kutoa pesa', vocha: 'Vocha', umeme: 'Umeme',
  float: 'Nunua Float', cash_in: 'Ongeza Cash', cash_out: 'Toa Cash',
  float_in: 'Ongeza Float', float_out: 'Punguza Float',
  lipa_sale: 'Mauzo Lipa Namba', lipa_settlement: 'Settlement',
}

async function loadTransactions() {
  loading.value = true
  const params = {
    per_page: 15,
    page: page.value,
  }
  if (filterType.value) params.types = filterType.value
  if (filterNetwork.value) params.network_id = filterNetwork.value
  if (dateFrom.value) params.date_from = dateFrom.value
  if (dateTo.value) params.date_to = dateTo.value

  const response = await api.get('/transactions', { params })
  transactions.value = response.data.data
  lastPage.value = response.data.last_page
  total.value = response.data.total
  loading.value = false
}

async function loadNetworks() {
  const response = await api.get('/networks')
  networks.value = response.data
}

// Vichujio vikibadilika, rudi ukurasa 1
function applyFilters() {
  page.value = 1
  loadTransactions()
}

function clearFilters() {
  filterType.value = ''
  filterNetwork.value = ''
  dateFrom.value = ''
  dateTo.value = ''
  applyFilters()
}

function goToPage(p) {
  page.value = p
  loadTransactions()
}

onMounted(() => {
  loadNetworks()
  loadTransactions()
})
</script>
<template>
  <div>
    <h1 class="text-2xl font-bold text-emerald-600 mb-6">Miamala</h1>

    <!-- Vichujio -->
    <div class="bg-white p-4 rounded-2xl shadow-sm mb-4">
      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <!-- Aina -->
        <div>
          <label class="text-xs font-medium text-slate-500">Aina</label>
          <select v-model="filterType" @change="applyFilters"
                  class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500">
            <option value="">Aina zote</option>
            <option v-for="(label, key) in types" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>

        <!-- Mtandao -->
        <div>
          <label class="text-xs font-medium text-slate-500">Mtandao</label>
          <select v-model="filterNetwork" @change="applyFilters"
                  class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500">
            <option value="">Mitandao yote</option>
            <option v-for="n in networks" :key="n.id" :value="n.id">{{ n.name }}</option>
          </select>
        </div>

        <!-- Kuanzia -->
        <div>
          <label class="text-xs font-medium text-slate-500">Kuanzia</label>
          <input v-model="dateFrom" @change="applyFilters" type="date"
                 class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500" />
        </div>

        <!-- Hadi -->
        <div>
          <label class="text-xs font-medium text-slate-500">Hadi</label>
          <input v-model="dateTo" @change="applyFilters" type="date"
                 class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500" />
        </div>
      </div>

      <!-- Vifungo vya haraka + ondoa -->
      <div class="flex items-center justify-between mt-3">
        <span class="text-xs text-slate-400">{{ total }} miamala</span>
        <button @click="clearFilters"
                class="text-xs font-semibold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-lg">
          Ondoa vichujio
        </button>
      </div>
    </div>

    <!-- Jedwali -->
    <div v-if="loading" class="text-center text-slate-400 py-10">Inapakia...</div>
    <TransactionTable v-else :transactions="transactions" @edit="startEdit" @delete="() => {}" />

    <!-- Pagination ya namba -->
    <div v-if="lastPage > 1" class="flex items-center justify-center gap-2 mt-4">
      <button @click="goToPage(page - 1)" :disabled="page === 1"
              class="px-3 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
        ‹
      </button>

      <button v-for="p in lastPage" :key="p" @click="goToPage(p)"
              :class="[
          'px-3.5 py-2 rounded-lg text-sm font-semibold border',
          page === p
            ? 'bg-emerald-600 text-white border-emerald-600'
            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
        ]">
        {{ p }}
      </button>

      <button @click="goToPage(page + 1)" :disabled="page === lastPage"
              class="px-3 py-2 rounded-lg text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
        ›
      </button>
    </div>
    <!-- Modal ya kuhariri -->
    <BaseModal :show="!!editing" title="Hariri Muamala" @close="onCancel">
      <TransactionForm
          :networks="networks"
          :editing="editing"
          @updated="onUpdated"
          @cancel="onCancel"
      />
    </BaseModal>
  </div>
</template>