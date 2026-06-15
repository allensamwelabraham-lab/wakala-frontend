<script setup>
import {LayoutDashboard, ChartLine, Layers, Smartphone, Receipt, Users, LogOut, X} from 'lucide-vue-next'
import {useRouter} from 'vue-router'
import api from '../api'

defineProps({
  open: Boolean,
})

const emit = defineEmits(['close'])

const router = useRouter()

// Role na jina kutoka login/register
const role = localStorage.getItem('role')
const userName = localStorage.getItem('userName')
const isBoss = role === 'boss'

const menu = [
  {name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard},
  {name: 'Miamala', path: '/miamala', icon: Receipt},
  {name: 'Ripoti', path: '/reports', icon: ChartLine},
  {name: 'Mitandao', path: '/networks', icon: Layers},
  {name: 'Lipa Namba', path: '/lipa-namba', icon: Smartphone},
  {name: 'Wafanyakazi', path: '/employees', icon: Users, bossOnly: true},
]

// Onyesha menyu kulingana na role
const visibleMenu = menu.filter(item => !item.bossOnly || isBoss)

async function logout() {
  try {
    await api.post('/logout')
  } catch (e) {
    // endelea kusafisha hata kama kuna kosa
  }
  localStorage.removeItem('token')
  localStorage.removeItem('role')
  localStorage.removeItem('userName')
  router.push('/login')
}
</script>

<template>
  <!-- Kivuli cha nyuma (kwenye simu, sidebar ikiwa wazi) -->
  <div
      v-if="open"
      @click="emit('close')"
      class="fixed inset-0 bg-black/40 z-30 lg:hidden"
  ></div>

  <!-- Sidebar -->
  <aside
      :class="[
      'w-56 flex-shrink-0 bg-white border-r border-slate-200 p-4 flex flex-col gap-1 z-40',
      'fixed inset-y-0 left-0 transition-transform lg:static lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <!-- Logo + jina la mtumiaji + kitufe cha kufunga (simu) -->
    <div class="flex items-center justify-between px-2 pb-4">
      <div class="flex items-center gap-2">
        <div class="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">W</div>
        <div>
          <span class="font-semibold text-slate-800 block leading-tight">Wakala</span>
          <span class="text-xs text-slate-400 leading-tight">{{ userName }} {{ isBoss ? '(Boss)' : '' }}</span>
        </div>
      </div>
      <button @click="emit('close')" class="lg:hidden text-slate-400 p-1">
        <X class="w-5 h-5"/>
      </button>
    </div>

    <!-- Menyu (kulingana na role) -->
    <RouterLink
        v-for="item in visibleMenu"
        :key="item.path"
        :to="item.path"
        @click="emit('close')"
        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition text-slate-500 hover:bg-slate-50"
        active-class="bg-emerald-50 text-emerald-700"
    >
      <component :is="item.icon" class="w-5 h-5"/>
      {{ item.name }}
    </RouterLink>

    <!-- Logout chini -->
    <button
        @click="logout"
        class="mt-auto flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
    >
      <LogOut class="w-5 h-5"/>
      Toka
    </button>
  </aside>
</template>