<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps<{
  page: number
  totalPages: number
  total: number
  limit: number
}>()

const emit = defineEmits<{
  (e: 'update:page', val: number): void
}>()

const startItem = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.limit + 1))
const endItem = computed(() => Math.min(props.total, props.page * props.limit))

const visiblePages = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, props.page - 2)
  const end = Math.min(props.totalPages, props.page + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})
</script>

<template>
  <div v-if="total > 0" class="flex flex-wrap items-center justify-between gap-3 pt-3 text-xs text-slate-600">
    <p>
      Menampilkan <strong class="text-slate-900">{{ startItem }}–{{ endItem }}</strong> dari
      <strong class="text-slate-900">{{ total }}</strong> data
    </p>

    <div v-if="totalPages > 1" class="flex items-center gap-1">
      <button
        type="button"
        :disabled="page <= 1"
        class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        @click="emit('update:page', page - 1)"
      >
        <ChevronLeft class="w-4 h-4" />
      </button>

      <button
        v-for="p in visiblePages"
        :key="p"
        type="button"
        class="min-w-[30px] h-8 px-2 rounded-lg font-semibold transition cursor-pointer"
        :class="p === page ? 'bg-emerald-600 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'"
        @click="emit('update:page', p)"
      >
        {{ p }}
      </button>

      <button
        type="button"
        :disabled="page >= totalPages"
        class="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        @click="emit('update:page', page + 1)"
      >
        <ChevronRight class="w-4 h-4" />
      </button>
    </div>
  </div>
</template>
