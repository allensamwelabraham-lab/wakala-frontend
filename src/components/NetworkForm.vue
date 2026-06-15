<script setup>
import { ref, watch } from 'vue'
import api from '../api'

const props = defineProps({
  editing: Object,   // mtandao wa kuhariri (null = kuongeza mpya)
})

const emit = defineEmits(['saved', 'cancel'])

// Data ya fomu
const form = ref({
  name: '',
  color: '#1fc46b',
  float_balance: '',
})

// Jaza fomu wakati wa kuhariri
watch(() => props.editing, (network) => {
  if (network) {
    form.value = {
      name: network.name,
      color: network.color,
      float_balance: network.float_balance,
    }
  }
}, { immediate: true })

async function submit() {
  if (!form.value.name) {
    alert('Tafadhali weka jina la mtandao')
    return
  }

  const payload = {
    name: form.value.name,
    color: form.value.color,
    float_balance: Number(form.value.float_balance) || 0,
  }

  try {
    if (props.editing) {
      await api.put(`/networks/${props.editing.id}`, payload)
    } else {
      await api.post('/networks', payload)
    }
    emit('saved')
  } catch (e) {
    alert('Kuna tatizo. Jaribu tena.')
  }
}
</script>

<template>
  <div>
    <label class="text-xs font-medium text-slate-500">Jina la mtandao</label>
    <input
        v-model="form.name"
        type="text"
        placeholder="mf. Airtel Money"
        class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-3 outline-none focus:border-emerald-500"
    />

    <label class="text-xs font-medium text-slate-500">Rangi</label>
    <input
        v-model="form.color"
        type="color"
        class="w-full h-11 border border-slate-200 rounded-xl px-1 mt-1 mb-3 cursor-pointer"
    />

    <label class="text-xs font-medium text-slate-500">Float iliyopo (TZS)</label>
    <input
        v-model="form.float_balance"
        type="number"
        placeholder="mf. 30000"
        class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 mb-4 outline-none focus:border-emerald-500"
    />

    <div class="flex gap-2">
      <button
          @click="submit"
          class="flex-1 bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500"
      >
        {{ editing ? 'Sasisha' : 'Ongeza' }}
      </button>
      <button
          @click="emit('cancel')"
          class="px-5 bg-slate-100 text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-200"
      >
        Ghairi
      </button>
    </div>
  </div>
</template>