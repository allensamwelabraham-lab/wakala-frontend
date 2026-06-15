<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import api from '../api'

// Data ya fomu
const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

// Kazi ya kuingia
async function login() {
  error.value = ''
  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value,
    })

    // Hifadhi token
    localStorage.setItem('token', response.data.token)
    localStorage.setItem('role', response.data.user.role)
    localStorage.setItem('userName', response.data.user.name)

    // Kwa sasa, onyesha ujumbe (baadaye tutapeleka dashboard)
    router.push('/dashboard')
  } catch (e) {
    error.value = 'Email au password si sahihi.'
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-100 flex items-center justify-center">
    <div class="bg-white p-8 rounded-2xl shadow-lg w-full max-w-sm">
      <h1 class="text-2xl font-bold text-emerald-600 text-center">Wakala Manager</h1>
      <p class="text-slate-500 text-center mt-1 mb-6">Ingia kwenye akaunti yako</p>

      <input
          v-model="email"
          type="email"
          placeholder="Email"
          class="w-full border border-slate-200 rounded-xl px-4 py-3 mb-3 focus:border-emerald-500 outline-none"
      />

      <input
          v-model="password"
          type="password"
          placeholder="Password"
          class="w-full border border-slate-200 rounded-xl px-4 py-3 mb-3 focus:border-emerald-500 outline-none"
      />

      <p v-if="error" class="text-rose-500 text-sm mb-3">{{ error }}</p>

      <button
          @click="login"
          class="w-full bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500"
      >
        Ingia
      </button>
      <p class="text-sm text-slate-400 text-center mt-4">
        Huna akaunti?
        <RouterLink to="/register" class="text-emerald-600 font-semibold hover:underline">Fungua biashara yako</RouterLink>
      </p>
    </div>
  </div>
</template>