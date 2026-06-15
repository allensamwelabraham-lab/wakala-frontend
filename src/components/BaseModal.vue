<script setup>
defineProps({
  show: Boolean,
  title: String,
})
defineEmits(['close'])
</script>

<template>
  <!-- Pazia (overlay) — linaonekana tu kama show=true -->
  <div
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
      @click.self="$emit('close')"
  >
    <!-- Kisanduku cheupe -->
    <div class="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
      <!-- Kichwa -->
      <div class="flex items-center justify-between p-5 border-b border-slate-100">
        <h3 class="font-bold text-slate-800">{{ title }}</h3>
        <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 text-xl leading-none">
          &times;
        </button>
      </div>

      <!-- Maudhui (fomu itakuja hapa) -->
      <div class="p-5">
        <slot />
      </div>
    </div>
  </div>
</template>