<script setup>
import { ref, watch, computed } from 'vue'
import api from '../api'

const props = defineProps({
  networks: Array,
  editing: Object,
  mode: { type: String, default: 'common' },   // 'common' au 'adjustment'
})

const emit = defineEmits(['recorded', 'updated', 'cancel'])

// Miamala ya kawaida — inagusa cash NA float
const commonTypes = {
  weka:  'Kuweka pesa',
  toa:   'Kutoa pesa',
  vocha: 'Vocha',
  umeme: 'Umeme',

}

// Marekebisho — yanagusa tanki MOJA
const adjustmentTypes = {
  cash_in:   'Ongeza Cash',
  cash_out:  'Toa Cash',
  float_in:  'Ongeza Float',
  float_out: 'Punguza Float',
}

// Data ya fomu (lazima iwe KABLA ya computed)
const form = ref({
  type: props.mode === 'adjustment' ? 'cash_in' : 'weka',
  network_id: null,
  amount: '',
  commission: '',
  note: '',
})

// Computed — sasa zinakuja BAADA ya form
const isAdjustment = computed(() => form.value.type in adjustmentTypes)
const needsNetwork = computed(() =>
    form.value.type !== 'cash_in' && form.value.type !== 'cash_out'
)
const needsCommission = computed(() => !isAdjustment.value)
// Mode halisi: wakati wa kuhariri, tegemea aina ya muamala
const activeMode = computed(() => {
  if (props.editing) {
    return isAdjustment.value ? 'adjustment' : 'common'
  }
  return props.mode
})
// Jaza fomu wakati wa kuhariri
watch(() => props.editing, (txn) => {
  if (txn) {
    form.value = {
      type: txn.type,
      network_id: txn.network_id,
      amount: txn.amount,
      commission: txn.commission,
      note: txn.note || '',
    }
  }
}, { immediate: true })

async function submit() {
  if (!form.value.amount || form.value.amount <= 0) {
    alert('Tafadhali weka kiasi sahihi')
    return
  }

  const payload = {
    type: form.value.type,
    amount: Number(form.value.amount),
    commission: Number(form.value.commission) || 0,
    note: form.value.note,
    network_id: needsNetwork.value ? form.value.network_id : null,
  }

  try {
    if (props.editing) {
      await api.put(`/transactions/${props.editing.id}`, payload)
      emit('updated')
    } else {
      await api.post('/transactions', payload)
      emit('recorded')
    }
    resetForm()
  } catch (e) {
    const message = e.response?.data?.message || 'Kuna tatizo. Jaribu tena.'
    alert(message)
  }
}

function resetForm() {
  form.value = {
    type: props.mode === 'adjustment' ? 'cash_in' : 'weka',
    network_id: props.networks?.[0]?.id ?? null,
    amount: '',
    commission: '',
    note: '',
  }
}

function cancelEdit() {
  resetForm()
  emit('cancel')
}
</script>

<template>
  <div class="bg-white p-5 rounded-2xl shadow-sm">
    <!-- Miamala ya kawaida -->
    <p v-if="activeMode === 'common'" class="text-xs font-medium text-slate-500 mb-2">Aina ya muamala</p>
    <div v-if="activeMode === 'common'" class="flex flex-wrap gap-2 mb-3">
      <button
          v-for="(label, key) in commonTypes"
          :key="key"
          @click="form.type = key"
          :class="[
          'px-3 py-2 rounded-xl text-sm font-semibold border',
          form.type === key
            ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
            : 'bg-white border-slate-200 text-slate-500',
        ]"
      >
        {{ label }}
      </button>
    </div>

    <!-- Marekebisho -->
    <p v-if="activeMode === 'adjustment'" class="text-xs font-medium text-slate-400 mb-2">Aina ya marekebisho</p>
    <div v-if="activeMode === 'adjustment'" class="flex flex-wrap gap-2 mb-4">
      <button
          v-for="(label, key) in adjustmentTypes"
          :key="key"
          @click="form.type = key"
          :class="[
          'px-3 py-2 rounded-xl text-sm font-semibold border',
          form.type === key
            ? 'bg-amber-50 border-amber-500 text-amber-700'
            : 'bg-white border-slate-200 text-slate-500',
        ]"
      >
        {{ label }}
      </button>
    </div>

    <!-- Mtandao + Kiasi -->
    <div class="grid grid-cols-2 gap-3">
      <div v-if="needsNetwork">
        <label class="text-xs font-medium text-slate-500">Mtandao</label>
        <select
            v-model="form.network_id"
            class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500"
        >
          <option v-for="n in networks" :key="n.id" :value="n.id">{{ n.name }}</option>
        </select>
      </div>

      <div>
        <label class="text-xs font-medium text-slate-500">Kiasi (TZS)</label>
        <input
            v-model="form.amount"
            type="number"
            placeholder="mf. 50000"
            class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500"
        />
      </div>

      <div v-if="needsCommission">
        <label class="text-xs font-medium text-slate-500">Kamishini (TZS)</label>
        <input
            v-model="form.commission"
            type="number"
            placeholder="mf. 600"
            class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500"
        />
      </div>

      <div v-if="!isAdjustment">
        <label class="text-xs font-medium text-slate-500">Maelezo (hiari)</label>
        <input
            v-model="form.note"
            type="text"
            placeholder="jina la mteja"
            class="w-full border border-slate-200 rounded-xl px-3 py-2.5 mt-1 outline-none focus:border-emerald-500"
        />
      </div>
    </div>

    <!-- Vifungo -->
    <div class="flex gap-2 mt-4">
      <button
          @click="submit"
          class="flex-1 bg-emerald-600 text-white font-semibold py-3 rounded-xl hover:bg-emerald-500"
      >
        {{ editing ? 'Sasisha Muamala' : 'Rekodi Muamala' }}
      </button>

      <button
          v-if="editing"
          @click="cancelEdit"
          class="px-5 bg-slate-100 text-slate-600 font-semibold py-3 rounded-xl hover:bg-slate-200"
      >
        Ghairi
      </button>
    </div>
  </div>
</template>