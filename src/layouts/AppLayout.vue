<script setup>
import { ref } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import { Menu } from 'lucide-vue-next'

const sidebarOpen = ref(false)
</script>

<template>
  <div class="flex min-h-screen bg-slate-100">
    <!-- Sidebar -->
    <Sidebar :open="sidebarOpen" @close="sidebarOpen = false" />

    <!-- Nafasi ya maudhui -->
    <div class="flex-1 min-w-0 flex flex-col">
      <!-- Kichwa cha simu (kitufe cha menyu) — kwenye simu tu -->
      <header class="lg:hidden flex items-center gap-3 bg-white border-b border-slate-200 px-4 py-3">
        <button @click="sidebarOpen = true" class="text-slate-600 p-1">
          <Menu class="w-6 h-6" />
        </button>
        <span class="font-bold text-emerald-600">Wakala</span>
      </header>

      <!-- Maudhui -->
      <main class="flex-1 p-4 lg:p-6 overflow-x-hidden">
        <RouterView />
      </main>
    </div>
  </div>
</template>