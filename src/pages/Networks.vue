<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import { money } from '../format'
import { Plus, Pencil } from 'lucide-vue-next'
import BaseModal from '../components/BaseModal.vue'
import NetworkForm from '../components/NetworkForm.vue'

const networks = ref([])
const showForm = ref(false)
const editing = ref(null)
const isBoss = localStorage.getItem('role') === 'boss'
async function loadNetworks() {
  const response = await api.get('/networks')
  networks.value = response.data
}

function addNetwork() {
  editing.value = null
  showForm.value = true
}

function editNetwork(network) {
  editing.value = network
  showForm.value = true
}

function onSaved() {
  showForm.value = false
  editing.value = null
  loadNetworks()
}

function closeForm() {
  showForm.value = false
  editing.value = null
}

onMounted(loadNetworks)
</script>

<template>
  <div>
    <!-- Kichwa + kitufe -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-emerald-600">Mitandao</h1>
      <button
          v-if="isBoss"
          @click="addNetwork"
          class="flex items-center gap-1 text-sm font-semibold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100"
      >
        <Plus class="w-4 h-4" /> Ongeza Mtandao
      </button>
    </div>

    <!-- Kadi za mitandao -->
    <div class="grid grid-cols-2 lg:grid-cols-3 gap-4">
      <div
          v-for="network in networks"
          :key="network.id"
          class="bg-white p-5 rounded-2xl shadow-sm relative group"
      >
        <button
            v-if="isBoss"
            @click="editNetwork(network)"
            class="absolute top-3 right-3 text-slate-400 hover:text-sky-600 p-1 rounded-lg hover:bg-sky-50"
        >
          <Pencil class="w-4 h-4" />
        </button>
        <div class="flex items-center gap-2">
          <span class="w-3 h-3 rounded-full" :style="{ background: network.color }"></span>
          <span class="font-semibold text-slate-700">{{ network.name }}</span>
        </div>
        <p class="text-2xl font-bold text-slate-900 mt-3">{{ money(network.float_balance) }}</p>
        <p class="text-xs text-slate-400">TZS float</p>
      </div>
    </div>

    <!-- Modal ya mtandao -->
    <BaseModal :show="showForm" :title="editing ? 'Hariri Mtandao' : 'Ongeza Mtandao'" @close="closeForm">
      <NetworkForm
          :editing="editing"
          @saved="onSaved"
          @cancel="closeForm"
      />
    </BaseModal>
  </div>
</template>