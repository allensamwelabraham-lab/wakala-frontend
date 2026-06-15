<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import api from '../api'

const router = useRouter()

const form = ref({
  name: '',
  business_name: '',
  email: '',
  password: '',
})
const error = ref('')
const loading = ref(false)

async function register() {
  error.value = ''
  loading.value = true
  try {
    const response = await api.post('/register', form.value)
    localStorage.setItem('token', response.data.token)
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Kuna tatizo. Jaribu tena.'
  }
  loading.value = false
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex items-center justify-center p-4">
    <div class="bg-white p-8 rounded-2xl shadow-sm w-full max-w-md">
      <div class="flex items-center gap-2 mb-6">
        <div class="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">W</div>
        <div>
          <h1 class="font-bold text-slate-800">Fungua Biashara Yako</h1>
          <p class="text-xs text-slate-400">Jisajili kama boss wa wakala wako</p>
        </div>
      </div>

      <label class="text-xs font-medium text-slate-500">Jina lako</label>
      <input v-model="form.name" type="text" placeholder="mf. Allen"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

      <label class="text-xs font-medium text-slate-500">Jina la biashara</label>
      <input v-model="form.business_name" type="text" placeholder="mf. Wakala wa Allen"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

      <label class="text-xs font-medium text-slate-500">Barua pepe</label>
      <input v-model="form.email" type="email" placeholder="mf. allen@mfano.com"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500" />

      <label class="text-xs font-medium text-slate-500">Nenosiri (angalau herufi 8)</label>
      <input v-model="form.password" type="password" placeholder="••••••••"
             class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500" />

      <p v-if="error" class="text-sm text-rose-600 bg-rose-50 rounded-xl px-3 py-2 mb-4">{{ error }}</p>

      <button @click="register" :disabled="loading"
              class="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500 disabled:opacity-60">
        {{ loading ? 'Inasajili...' : 'Fungua Biashara' }}
      </button>

      <p class="text-sm text-slate-400 text-center mt-4">
        Una akaunti tayari?
        <RouterLink to="/login" class="text-emerald-600 font-semibold hover:underline">Ingia hapa</RouterLink>
      </p>
    </div>
  </div>
</template>