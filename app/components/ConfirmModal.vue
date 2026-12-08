<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

defineProps<{
  open: boolean
  title: string
  message: string
  confirmText?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1100] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      @click.self="emit('cancel')"
    >
      <div class="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4">
        <div class="flex items-start gap-3">
          <div class="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle class="w-5 h-5" />
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-900">{{ title }}</h3>
            <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ message }}</p>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            :disabled="loading"
            class="h-8 px-3.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            @click="emit('cancel')"
          >
            Batal
          </button>
          <button
            type="button"
            :disabled="loading"
            class="h-8 px-3.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-60"
            @click="emit('confirm')"
          >
            {{ loading ? 'Memproses...' : (confirmText || 'Hapus') }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
