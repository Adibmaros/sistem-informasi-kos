<script setup lang="ts">
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-vue-next'

const { toasts, removeToast } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-4 right-4 z-[1200] flex flex-col gap-2 max-w-xs w-full pointer-events-none px-4 sm:px-0">
      <div
        v-for="t in toasts"
        :key="t.id"
        class="pointer-events-auto flex items-start gap-2.5 p-3 rounded-xl shadow-lg border text-xs font-medium bg-white"
        :class="
          t.type === 'error'
            ? 'border-red-200 text-red-800'
            : t.type === 'info'
              ? 'border-blue-200 text-blue-800'
              : 'border-emerald-200 text-emerald-800'
        "
      >
        <AlertCircle v-if="t.type === 'error'" class="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        <Info v-else-if="t.type === 'info'" class="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <CheckCircle2 v-else class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />

        <p class="flex-1 leading-snug">{{ t.message }}</p>

        <button
          type="button"
          class="text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
          aria-label="Tutup notifikasi"
          @click="removeToast(t.id)"
        >
          <X class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </Teleport>
</template>
