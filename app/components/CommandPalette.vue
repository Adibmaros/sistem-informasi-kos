<script setup lang="ts">
import { Search, MapPin, Navigation, Moon, Globe, Satellite, BarChart3, PlusCircle, X } from 'lucide-vue-next'
import type { KostItem } from './KostCard.vue'
import { PALEMBANG_LANDMARKS } from '~/utils/palembang-landmarks'
import { formatPriceRange } from '~/utils/format'
import type { MapStyle } from '~/composables/useAppTheme'

const props = defineProps<{
  open: boolean
  kosts: KostItem[]
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select-kost', kost: KostItem): void
  (e: 'select-landmark', id: string): void
  (e: 'open-analytics'): void
  (e: 'set-map-style', style: MapStyle): void
  (e: 'toggle-dark'): void
}>()

const query = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

watch(
  () => props.open,
  async (val) => {
    if (val) {
      query.value = ''
      await nextTick()
      inputRef.value?.focus()
    }
  }
)

const matchedKosts = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = q
    ? props.kosts.filter(
        (k) =>
          k.nama.toLowerCase().includes(q) ||
          k.alamat.toLowerCase().includes(q) ||
          (k.kecamatan || '').toLowerCase().includes(q)
      )
    : props.kosts
  return list.slice(0, 5)
})

const matchedLandmarks = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = q
    ? PALEMBANG_LANDMARKS.filter((l) => l.name.toLowerCase().includes(q) || l.category.toLowerCase().includes(q))
    : PALEMBANG_LANDMARKS
  return list.slice(0, 4)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1150] bg-slate-900/50 backdrop-blur-[2px] flex items-start justify-center pt-16 sm:pt-24 px-4"
      @click.self="emit('close')"
    >
      <div class="pk-card bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
        <!-- Search Input -->
        <div class="px-4 py-3 border-b border-slate-200 pk-border flex items-center gap-2.5">
          <Search class="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            placeholder="Cari kos, kampus, stasiun LRT, atau aksi cepat..."
            class="flex-1 bg-transparent text-sm focus:outline-none"
            @keydown.escape="emit('close')"
          />
          <button
            type="button"
            aria-label="Tutup command palette"
            class="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Results -->
        <div class="max-h-[60dvh] overflow-y-auto p-2 space-y-3 text-xs">
          <!-- Quick Actions -->
          <div>
            <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Aksi Cepat &amp; Tema</p>
            <div class="grid grid-cols-2 gap-1 mt-1">
              <button
                type="button"
                class="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left font-medium cursor-pointer"
                @click="emit('set-map-style', 'satellite'); emit('close')"
              >
                <Satellite class="w-3.5 h-3.5 text-emerald-600" /> Peta Satelit
              </button>
              <button
                type="button"
                class="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left font-medium cursor-pointer"
                @click="emit('set-map-style', 'standard'); emit('close')"
              >
                <Globe class="w-3.5 h-3.5 text-blue-600" /> Peta Standar
              </button>
              <button
                type="button"
                class="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left font-medium cursor-pointer"
                @click="emit('toggle-dark'); emit('close')"
              >
                <Moon class="w-3.5 h-3.5 text-amber-500" /> Toggle Mode Gelap
              </button>
              <button
                type="button"
                class="flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left font-medium cursor-pointer"
                @click="emit('open-analytics'); emit('close')"
              >
                <BarChart3 class="w-3.5 h-3.5 text-emerald-600" /> Statistik Harga
              </button>
              <NuxtLink
                to="/ajukan"
                class="col-span-2 flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-emerald-700 font-semibold"
                @click="emit('close')"
              >
                <PlusCircle class="w-3.5 h-3.5" /> Ajukan Data Kos Baru
              </NuxtLink>
            </div>
          </div>

          <!-- Landmarks -->
          <div v-if="matchedLandmarks.length">
            <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Kampus &amp; Stasiun LRT</p>
            <div class="space-y-0.5 mt-1">
              <button
                v-for="lm in matchedLandmarks"
                :key="lm.id"
                type="button"
                class="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-amber-50 text-left cursor-pointer"
                @click="emit('select-landmark', lm.id); emit('close')"
              >
                <span class="flex items-center gap-2 font-medium">
                  <Navigation class="w-3.5 h-3.5 text-amber-500" />
                  {{ lm.name }}
                </span>
                <span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">{{ lm.category }}</span>
              </button>
            </div>
          </div>

          <!-- Kosts -->
          <div v-if="matchedKosts.length">
            <p class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Daftar Kos</p>
            <div class="space-y-0.5 mt-1">
              <button
                v-for="k in matchedKosts"
                :key="k.id"
                type="button"
                class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-left cursor-pointer"
                @click="emit('select-kost', k); emit('close')"
              >
                <span class="flex items-center gap-2 min-w-0">
                  <MapPin class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span class="font-semibold truncate">{{ k.nama }}</span>
                </span>
                <span class="font-bold text-emerald-700 shrink-0">{{ formatPriceRange(k.hargaMin, k.hargaMax, k.hargaCatatan) }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
