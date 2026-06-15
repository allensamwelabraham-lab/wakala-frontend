<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import { UserPlus, Trash2 } from 'lucide-vue-next'
import BaseModal from '../components/BaseModal.vue'
import Toast from '../components/Toast.vue'

const employees = ref([])
const showForm = ref(false)
const toast = ref(null)

const form = ref({ name: '', email: '', password: '' })

async function loadEmployees() {
  const response = await api.get('/employees')
  employees.value = response.data
}

async function addEmployee() {
  if (!form.value.name || !form.value.email || !form.value.password) {
    toast.value.notify('Jaza taarifa zote', 'error')
    return
  }
  try {
    await api.post('/employees', form.value)
    form.value = { name: '', email: '', password: '' }
    showForm.value = false
    loadEmployees()
    toast.value.notify('Mfanyakazi amesajiliwa ✓')
  } catch (e) {
    toast.value.notify(e.response?.data?.message || 'Kuna tatizo.', 'error')
  }
}

async function removeEmployee(employee) {
  if (!confirm(`Una uhakika unataka kumwondoa ${employee.name}?`)) return
  try {
    await api.delete(`/employees/${employee.id}`)
    loadEmployees()
    toast.value.notify('Mfanyakazi ameondolewa ✓')
  } catch (e) {
    toast.value.notify(e.response?.data?.message || 'Kuna tatizo.', 'error')
  }
}

onMounted(loadEmployees)
</script>

<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-emerald-600">Wafanyakazi</h1>
      <button @click="showForm = true"
              class="flex items-center gap-1 text-sm font-semibold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl hover:bg-emerald-100">
        <UserPlus class="w-4 h-4" /> Sajili Mfanyakazi
      </button>
    </div>

    <!-- Orodha ya wafanyakazi -->
    <div class="bg-white rounded-2xl shadow-sm overflow-hidden">
      <p v-if="employees.length === 0" class="text-center text-slate-400 py-10">
        Hakuna wafanyakazi bado. Sajili wa kwanza!
      </p>
      <div
          v-for="e in employees"
          :key="e.id"
          class="flex items-center justify-between px-5 py-4 border-b border-slate-50 last:border-0"
      >
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
            {{ e.name.charAt(0).toUpperCase() }}
          </div>
          <div>
            <p class="font-semibold text-slate-800">{{ e.name }}</p>
            <p class="text-xs text-slate-400">{{ e.email }}</p>
          </div>
        </div>
        <button @click="removeEmployee(e)"
                class="text-slate-400 hover:text-rose-600 p-2 rounded-lg hover:bg-rose-50">
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Modal ya kusajili -->
    <BaseModal :show="showForm" title="Sajili Mfanyakazi" @close="showForm = false">
      <label class="text-xs font-medium text-slate-500">Jina</label>
      <input v-model="form.name" type="text" placeholder="mf. Juma"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

      <label class="text-xs font-medium text-slate-500">Barua pepe</label>
      <input v-model="form.email" type="email" placeholder="mf. juma@mfano.com"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

      <label class="text-xs font-medium text-slate-500">Nenosiri (atalitumia kuingia)</label>
      <input v-model="form.password" type="text" placeholder="angalau herufi 8"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500" />

      <button @click="addEmployee"
              class="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500">
        Sajili
      </button>
    </BaseModal>

    <Toast ref="toast" />
  </div>
</template>