<script setup lang="ts">
import { MoreVertical } from 'lucide-vue-next'

export interface ActionDropdownItem {
  label: string
  action: string
  tone?: 'default' | 'success' | 'warning' | 'danger'
  hidden?: boolean
}

const props = defineProps<{
  items: ActionDropdownItem[]
  label?: string
}>()

const emit = defineEmits<{
  (e: 'select', action: string): void
}>()

const open = ref(false)
const triggerRef = ref<HTMLButtonElement | null>(null)
const menuStyle = ref<Record<string, string>>({})

const visibleItems = computed(() => props.items.filter((i) => !i.hidden))

function computePosition() {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const menuWidth = 164
  const flipUp = window.innerHeight - rect.bottom < 170
  const left = Math.max(8, Math.min(window.innerWidth - menuWidth - 8, rect.right - menuWidth))

  menuStyle.value = flipUp
    ? {
        position: 'fixed',
        bottom: `${window.innerHeight - rect.top + 6}px`,
        left: `${left}px`,
        width: `${menuWidth}px`
      }
    : {
        position: 'fixed',
        top: `${rect.bottom + 6}px`,
        left: `${left}px`,
        width: `${menuWidth}px`
      }
}

function toggleMenu() {
  if (open.value) {
    open.value = false
    return
  }
  computePosition()
  open.value = true
}

function handleSelect(action: string) {
  open.value = false
  emit('select', action)
}

function handleOutsideClick(e: MouseEvent) {
  if (!open.value) return
  if (triggerRef.value && triggerRef.value.contains(e.target as Node)) return
  open.value = false
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
  }
}

function handleScroll() {
  if (open.value) open.value = false
}

onMounted(() => {
  window.addEventListener('click', handleOutsideClick)
  window.addEventListener('keydown', handleKeydown)
  window.addEventListener('scroll', handleScroll, true)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', handleOutsideClick)
  window.removeEventListener('keydown', handleKeydown)
  window.removeEventListener('scroll', handleScroll, true)
})
</script>

<template>
  <div class="inline-block">
    <button
      ref="triggerRef"
      type="button"
      aria-label="Menu aksi"
      class="inline-flex items-center gap-1 h-7 px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition cursor-pointer"
      @click.stop="toggleMenu"
    >
      <MoreVertical class="w-3.5 h-3.5 text-slate-500" />
      <span v-if="label">{{ label }}</span>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        :style="menuStyle"
        class="z-[1080] rounded-xl bg-white border border-slate-200 shadow-xl py-1 text-xs"
        @click.stop
      >
        <button
          v-for="item in visibleItems"
          :key="item.action"
          type="button"
          class="w-full text-left px-3 py-2 font-semibold transition cursor-pointer flex items-center"
          :class="
            item.tone === 'success'
              ? 'text-emerald-700 hover:bg-emerald-50'
              : item.tone === 'warning'
                ? 'text-amber-700 hover:bg-amber-50'
                : item.tone === 'danger'
                  ? 'text-red-600 hover:bg-red-50'
                  : 'text-slate-700 hover:bg-slate-50'
          "
          @click="handleSelect(item.action)"
        >
          {{ item.label }}
        </button>
      </div>
    </Teleport>
  </div>
</template>
