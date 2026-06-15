<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'
import TransactionForm from '../components/TransactionForm.vue'
import TransactionTable from '../components/TransactionTable.vue'
import BaseModal from '../components/BaseModal.vue'
import { money } from '../format'
import NetworkForm from '../components/NetworkForm.vue'
import { Settings2 } from 'lucide-vue-next'
const isBoss = localStorage.getItem('role') === 'boss'
const router = useRouter()

const stats = ref(null)
const transactions = ref([])

// Pagination
const page = ref(1)
const lastPage = ref(1)

// Kuhariri muamala
const editing = ref(null)

// Mitandao
const showNetworkForm = ref(false)
const editingNetwork = ref(null)

// Marekebisho
const showAdjustment = ref(false)

function onNetworkSaved() {
  showNetworkForm.value = false
  editingNetwork.value = null
  refreshAll()
}

function closeNetworkForm() {
  showNetworkForm.value = false
  editingNetwork.value = null
}

function onAdjusted() {
  showAdjustment.value = false
  refreshAll()
}

function startEdit(transaction) {
  // Lipa Namba ina mantiki yake — ielekeze ukurasa wake
  if (transaction.type === 'lipa_sale' || transaction.type === 'lipa_settlement') {
    router.push('/lipa-namba')
    return
  }
  editing.value = transaction
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function onUpdated() {
  editing.value = null
  refreshAll()
}

function onCancel() {
  editing.value = null
}

function nextPage() {
  if (page.value < lastPage.value) {
    page.value++
    loadTransactions()
  }
}

function prevPage() {
  if (page.value > 1) {
    page.value--
    loadTransactions()
  }
}

async function loadTransactions() {
  try {
    const response = await api.get('/transactions', {
      params: { per_page: 10, page: page.value },
    })
    transactions.value = response.data.data || []
    lastPage.value = response.data.last_page || 1
  } catch (error) {
    console.error('Transaction error:', error)
  }
}

async function loadDashboard() {
  try {
    const response = await api.get('/dashboard')
    stats.value = response.data
  } catch (error) {
    console.error('Dashboard error:', error)
  }
}

async function deleteTransaction(id) {
  try {
    await api.delete(`/transactions/${id}`)
    refreshAll()
  } catch (error) {
    console.error(error)
    alert('Kuna tatizo la kufuta. Jaribu tena.')
  }
}

function refreshAll() {
  loadDashboard()
  loadTransactions()
}

onMounted(() => {
  refreshAll()
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold text-emerald-600 mb-6">Dashboard</h1>

    <!-- Onyesha kila kitu PALE TU data inapokuwa tayari -->
    <div v-if="stats">

      <!-- Kadi za takwimu -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Cash Taslimu</p>
          <p class="text-2xl font-bold text-emerald-600 mt-2">{{ money(stats.cash_balance) }}</p>
          <p class="text-xs text-slate-400 mt-1">TZS</p>
        </div>

        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Jumla Float</p>
          <p class="text-2xl font-bold text-sky-600 mt-2">{{ money(stats.total_float) }}</p>
          <p class="text-xs text-slate-400 mt-1">TZS</p>
        </div>

        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Kamishini Leo</p>
          <p class="text-2xl font-bold text-amber-500 mt-2">{{ money(stats.commission_today) }}</p>
          <p class="text-xs text-slate-400 mt-1">TZS</p>
        </div>

        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Miamala Leo</p>
          <p class="text-2xl font-bold text-slate-700 mt-2">{{ stats.transactions_today }}</p>
          <p class="text-xs text-slate-400 mt-1">jumla</p>
        </div>

        <div class="bg-white p-5 rounded-2xl shadow-sm">
          <p class="text-xs uppercase text-slate-400 font-medium">Lipa Namba</p>
          <p class="text-2xl font-bold text-purple-600 mt-2">{{ money(stats.lipa_namba_balance) }}</p>
          <p class="text-xs text-slate-400 mt-1">TZS</p>
        </div>
      </div>

      <!-- Float ya Mitandao (kuona tu) -->
      <h2 class="text-sm font-semibold text-slate-700 mt-8 mb-3">Float ya Mitandao</h2>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
            v-for="network in stats.networks"
            :key="network.id"
            class="bg-white p-4 rounded-2xl shadow-sm"
        >
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full" :style="{ background: network.color }"></span>
            <span class="text-sm font-semibold text-slate-700">{{ network.name }}</span>
          </div>
          <p class="text-xl font-bold text-slate-900 mt-3">{{ money(network.float_balance) }}</p>
          <p class="text-xs text-slate-400">TZS float</p>
        </div>
      </div>

      <!-- Rekodi Muamala + kitufe cha Marekebisho -->
      <div class="flex items-center justify-between mt-8 mb-3">
        <h2 class="text-sm font-semibold text-slate-700">Rekodi Muamala Mpya</h2>
        <button
            v-if="isBoss"
            @click="showAdjustment = true"
            class="flex items-center gap-1 text-sm font-semibold text-amber-600 bg-amber-50 px-3 py-1.5 rounded-lg hover:bg-amber-100"
        >
          <Settings2 class="w-4 h-4" /> Marekebisho
        </button>
      </div>
      <TransactionForm
          :networks="stats.networks"
          @recorded="refreshAll"
      />

      <!-- Historia ya miamala -->
      <h2 class="text-sm font-semibold text-slate-700 mt-8 mb-3">Miamala</h2>
      <TransactionTable :transactions="transactions" @delete="deleteTransaction" @edit="startEdit" />

      <!-- Pagination -->
      <div v-if="lastPage > 1" class="flex items-center justify-between mt-4">
        <button @click="prevPage" :disabled="page === 1"
                class="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
          ← Iliyopita
        </button>
        <span class="text-sm text-slate-500">Ukurasa {{ page }} / {{ lastPage }}</span>
        <button @click="nextPage" :disabled="page === lastPage"
                class="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed">
          Inayofuata →
        </button>
      </div>
    </div>

    <!-- Onyesha hii PALE TU data bado haijaja -->
    <p v-else class="text-slate-400 mt-4">Inapakia...</p>

    <!-- Modal ya kuhariri MUAMALA -->
    <BaseModal :show="!!editing" title="Hariri Muamala" @close="onCancel">
      <TransactionForm
          :networks="stats?.networks || []"
          :editing="editing"
          @updated="onUpdated"
          @cancel="onCancel"
      />
    </BaseModal>

    <!-- Modal ya MTANDAO -->
    <BaseModal :show="showNetworkForm" :title="editingNetwork ? 'Hariri Mtandao' : 'Ongeza Mtandao'" @close="closeNetworkForm">
      <NetworkForm
          :editing="editingNetwork"
          @saved="onNetworkSaved"
          @cancel="closeNetworkForm"
      />
    </BaseModal>

    <!-- Modal ya MAREKEBISHO -->
    <BaseModal :show="showAdjustment" title="Marekebisho ya Cash / Float" @close="showAdjustment = false">
      <TransactionForm
          :networks="stats?.networks || []"
          mode="adjustment"
          @recorded="onAdjusted"
      />
    </BaseModal>
  </div>
</template>