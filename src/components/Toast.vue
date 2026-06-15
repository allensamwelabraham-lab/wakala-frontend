<script setup>
import { ref } from 'vue'
import { CircleCheck, CircleX } from 'lucide-vue-next'

const show = ref(false)
const message = ref('')
const type = ref('success')   // 'success' au 'error'

function notify(msg, kind = 'success') {
  message.value = msg
  type.value = kind
  show.value = true
  setTimeout(() => { show.value = false }, 3000)
}

// Ruhusu kuitwa kutoka nje (mzazi)
defineExpose({ notify })
</script>

<template>
  <Transition
      enter-active-class="transition duration-300"
      enter-from-class="opacity-0 translate-y-4"
      leave-active-class="transition duration-300"
      leave-to-class="opacity-0 translate-y-4"
  >
    <div
        v-if="show"
        class="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white font-medium text-sm"
        :class="type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'"
    >
      <component :is="type === 'success' ? CircleCheck : CircleX" class="w-5 h-5" />
      {{ message }}
    </div>
  </Transition>
</template>