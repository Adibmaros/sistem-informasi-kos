<script setup lang="ts">
import {
  Search,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  RotateCcw,
  BarChart3,
  GitCompareArrows,
  MapPin,
  PlusCircle,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Globe,
  Satellite,
  Navigation,
  X
} from 'lucide-vue-next'
import type { KostItem } from '~/components/KostCard.vue'
import type { RouteInfoPayload } from '~/components/KostMap.vue'
import { PALEMBANG_LANDMARKS } from '~/utils/palembang-landmarks'
import type { AccentTheme } from '~/composables/useAppTheme'

definePageMeta({
  layout: 'map'
})

const { loggedIn, user } = useUserSession()
const { showToast } = useToast()
const { isDark, accent, mapStyle, toggleDark, setAccent, setMapStyle } = useAppTheme()

const q = ref('')
const debouncedQ = ref('')
const tipe = ref('')
const kabupatenKota = ref('')
const kecamatan = ref('')
const maxHarga = ref('')
const tersediaOnly = ref(false)
const bebasBanjirOnly = ref(false)
const aksesMobilOnly = ref(false)
const selectedFacilities = ref<string[]>([])
const selectedLandmarkId = ref('')
const radiusKm = ref('2')
const bounds = ref('')
const sort = ref('recommended')
const showAdvanced = ref(false)

const selectedId = ref<string | null>(null)
const hoveredId = ref<string | null>(null)
const detailKost = ref<KostItem | null>(null)
const mobileView = ref<'map' | 'list'>('map')
const sidebarCollapsed = ref(false)
const routeInfo = ref<RouteInfoPayload | null>(null)

// Modals & Compare
const showAnalytics = ref(false)
const showCompare = ref(false)
const showCommandPalette = ref(false)
const compareList = ref<KostItem[]>([])

const accentOptions: Array<{ id: AccentTheme; color: string; label: string }> = [
  { id: 'emerald', color: 'bg-emerald-600', label: 'Emerald' },
  { id: 'blue', color: 'bg-blue-600', label: 'Musi Blue' },
  { id: 'amber', color: 'bg-amber-500', label: 'Ampera Amber' },
  { id: 'violet', color: 'bg-violet-600', label: 'Violet' }
]

function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    showCommandPalette.value = !showCommandPalette.value
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
})

const selectedLandmark = computed(() => {
  const found = PALEMBANG_LANDMARKS.find((l) => l.id === selectedLandmarkId.value)
  if (!found) return null
  return {
    ...found,
    radiusKm: Number(radiusKm.value) || 2
  }
})

watch(selectedLandmarkId, (val) => {
  if (val) {
    sort.value = 'nearest'
    bounds.value = ''
  } else {
    routeInfo.value = null
    if (sort.value === 'nearest') sort.value = 'recommended'
  }
})

let searchTimer: ReturnType<typeof setTimeout> | null = null
watch(q, (val) => {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    debouncedQ.value = val.trim()
  }, 300)
})

const { data: regionsData } = await useFetch('/api/regions')

const activeFilterCount = computed(() => {
  let count = 0
  if (tipe.value) count++
  if (maxHarga.value) count++
  if (kecamatan.value) count++
  if (kabupatenKota.value) count++
  if (tersediaOnly.value) count++
  if (bebasBanjirOnly.value) count++
  if (aksesMobilOnly.value) count++
  if (selectedLandmarkId.value) count++
  count += selectedFacilities.value.length
  return count
})

const queryParams = computed(() => {
  const params: Record<string, string> = { sort: sort.value }
  if (debouncedQ.value) params.q = debouncedQ.value
  if (tipe.value) params.tipe = tipe.value
  if (kabupatenKota.value) params.kabupatenKota = kabupatenKota.value
  if (kecamatan.value) params.kecamatan = kecamatan.value
  if (maxHarga.value) params.maxHarga = maxHarga.value
  if (tersediaOnly.value) params.tersediaOnly = 'true'
  if (bebasBanjirOnly.value) params.bebasBanjir = 'true'
  if (aksesMobilOnly.value) params.aksesJalan = 'MOBIL'
  if (selectedFacilities.value.length > 0) params.fasilitas = selectedFacilities.value.join(',')
  if (bounds.value) params.bounds = bounds.value
  if (selectedLandmark.value) {
    params.nearLat = String(selectedLandmark.value.lat)
    params.nearLng = String(selectedLandmark.value.lng)
    params.radiusKm = String(selectedLandmark.value.radiusKm)
  }
  return params
})

const { data: kostsRes, pending } = useLazyFetch<{ total: number; data: KostItem[] }>('/api/kosts', {
  query: queryParams,
  watch: [queryParams]
})

const kosts = computed(() => kostsRes.value?.data || [])

function toggleFacility(slug: string) {
  const idx = selectedFacilities.value.indexOf(slug)
  if (idx >= 0) selectedFacilities.value.splice(idx, 1)
  else selectedFacilities.value.push(slug)
}

function toggleLandmarkChip(id: string) {
  selectedLandmarkId.value = selectedLandmarkId.value === id ? '' : id
}

function toggleTipeChip(val: string) {
  tipe.value = tipe.value === val ? '' : val
}

function toggleCompare(kost: KostItem) {
  const idx = compareList.value.findIndex((c) => c.id === kost.id)
  if (idx >= 0) {
    compareList.value.splice(idx, 1)
    return
  }
  if (compareList.value.length >= 3) {
    showToast('Maksimal 3 kos untuk dibandingkan', 'info')
    return
  }
  compareList.value.push(kost)
}

function resetFilters() {
  q.value = ''
  debouncedQ.value = ''
  tipe.value = ''
  kabupatenKota.value = ''
  kecamatan.value = ''
  maxHarga.value = ''
  tersediaOnly.value = false
  bebasBanjirOnly.value = false
  aksesMobilOnly.value = false
  selectedFacilities.value = []
  selectedLandmarkId.value = ''
  radiusKm.value = '2'
  bounds.value = ''
  sort.value = 'recommended'
  selectedId.value = null
  routeInfo.value = null
}

function handleSelectKost(kost: KostItem) {
  selectedId.value = kost.id
  if (import.meta.client && window.innerWidth < 1024 && mobileView.value === 'list') {
    detailKost.value = kost
  }
}

function handleFocusOnMap(kost: KostItem) {
  detailKost.value = null
  selectedId.value = kost.id
  mobileView.value = 'map'
}

function handleSelectDistrictFromAnalytics(kec: string) {
  showAnalytics.value = false
  kecamatan.value = kec
  bounds.value = ''
}
</script>

<template>
  <div class="flex-1 min-h-0 flex overflow-hidden relative">
    <!-- Left Solution Sidebar (Collapsible on Desktop, List View on Mobile) -->
    <aside
      class="pk-surface pk-border shrink-0 min-h-0 h-full bg-white border-r border-slate-200 flex flex-col overflow-hidden z-20 transition-all duration-200"
      :class="[
        mobileView === 'list' ? 'flex w-full' : 'hidden lg:flex',
        sidebarCollapsed ? 'lg:w-0 lg:border-r-0' : 'lg:w-[410px] xl:w-[440px]'
      ]"
    >
      <!-- Compact Brand Header -->
      <div class="px-4 pt-3.5 pb-2.5 border-b border-slate-100 pk-border space-y-2.5 shrink-0">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="pk-btn-accent w-8 h-8 rounded-xl flex items-center justify-center shadow-sm">
              <MapPin class="w-4 h-4" />
            </span>
            <div>
              <h1 class="font-bold text-base leading-none">
                Palembang<span class="pk-text-accent">Kost</span>
              </h1>
              <p class="text-[11px] text-slate-500 mt-0.5">Peta Kos Palembang &amp; Sumsel</p>
            </div>
          </div>

          <div class="inline-flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Lipat sidebar"
              title="Mode Peta Penuh"
              class="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              @click="sidebarCollapsed = true"
            >
              <PanelLeftClose class="w-4 h-4" />
            </button>
            <button
              type="button"
              class="lg:hidden inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold cursor-pointer"
              @click="showAnalytics = true"
            >
              <BarChart3 class="w-3.5 h-3.5 text-emerald-600" /> Statistik
            </button>
            <NuxtLink
              to="/ajukan"
              class="pk-btn-accent lg:hidden inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-semibold"
            >
              <PlusCircle class="w-3.5 h-3.5" /> Ajukan
            </NuxtLink>
          </div>
        </div>

        <!-- Hero Search Input with Ctrl+K Hint -->
        <div class="relative">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            v-model="q"
            type="text"
            placeholder="Mau ngekos dekat mana? Unsri, UMP, LRT..."
            class="pk-input w-full pl-10 pr-16 py-2 text-sm rounded-xl border border-slate-300 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition"
          />
          <button
            type="button"
            title="Buka Command Palette (Ctrl+K)"
            class="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 text-[10px] font-bold text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 hover:text-slate-700 cursor-pointer"
            @click="showCommandPalette = true"
          >
            Ctrl K
          </button>
        </div>

        <!-- 1-Click Solution Chips -->
        <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-[11px] font-semibold">
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="maxHarga === '1000000' ? 'pk-btn-accent border-transparent' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="maxHarga = maxHarga === '1000000' ? '' : '1000000'"
          >
            ≤ 1 Juta
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="bebasBanjirOnly ? 'pk-btn-accent border-transparent' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="bebasBanjirOnly = !bebasBanjirOnly"
          >
            <ShieldCheck class="w-3 h-3" /> Bebas Banjir
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="selectedLandmarkId === 'unsri-bukit' ? 'bg-amber-500 text-white border-amber-500' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="toggleLandmarkChip('unsri-bukit')"
          >
            Dekat Unsri
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="selectedLandmarkId === 'ump' ? 'bg-amber-500 text-white border-amber-500' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="toggleLandmarkChip('ump')"
          >
            Dekat UMP
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="selectedLandmarkId === 'lrt-ampera' ? 'bg-amber-500 text-white border-amber-500' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="toggleLandmarkChip('lrt-ampera')"
          >
            Dekat LRT
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="tipe === 'PUTRI' ? 'bg-pink-600 text-white border-pink-600' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="toggleTipeChip('PUTRI')"
          >
            Putri
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0"
            :class="tipe === 'PUTRA' ? 'bg-blue-600 text-white border-blue-600' : 'pk-card bg-white text-slate-700 border-slate-200 hover:border-slate-300'"
            @click="toggleTipeChip('PUTRA')"
          >
            Putra
          </button>
        </div>

        <!-- Compact Control Strip -->
        <div class="flex items-center justify-between gap-2 pt-0.5 text-xs">
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border font-semibold transition cursor-pointer"
              :class="showAdvanced ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'pk-border border-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'"
              @click="showAdvanced = !showAdvanced"
            >
              <SlidersHorizontal class="w-3.5 h-3.5" />
              Filter
              <span
                v-if="activeFilterCount > 0"
                class="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] leading-none"
              >
                {{ activeFilterCount }}
              </span>
            </button>

            <button
              v-if="q || activeFilterCount > 0 || bounds || sort !== 'recommended'"
              type="button"
              class="inline-flex items-center gap-1 h-7 px-2 rounded-lg text-red-500 hover:bg-red-50 font-semibold cursor-pointer"
              @click="resetFilters"
            >
              <RotateCcw class="w-3 h-3" /> Reset
            </button>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-slate-500">
              <strong>{{ kosts.length }}</strong> kos
            </span>
            <select
              v-model="sort"
              aria-label="Urutkan daftar kos"
              class="pk-input h-7 px-2 rounded-lg border border-slate-200 bg-slate-50 text-[11px] font-semibold focus:outline-none"
            >
              <option v-if="selectedLandmark" value="nearest">Terdekat</option>
              <option value="recommended">Rekomendasi</option>
              <option value="cheapest">Termurah</option>
              <option value="expensive">Termahal</option>
              <option value="rooms">Kamar Terbanyak</option>
              <option value="newest">Terbaru</option>
            </select>
          </div>
        </div>

        <!-- Collapsible Filter Drawer -->
        <div v-if="showAdvanced" class="pt-2.5 border-t border-slate-100 pk-border space-y-2.5 text-xs">
          <div class="grid grid-cols-2 gap-2">
            <select v-model="selectedLandmarkId" class="pk-input col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="">Dekat Kampus / Stasiun LRT...</option>
              <option v-for="l in PALEMBANG_LANDMARKS" :key="l.id" :value="l.id">
                {{ l.category }}: {{ l.name }}
              </option>
            </select>

            <select v-if="selectedLandmarkId" v-model="radiusKm" class="col-span-2 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-950 font-semibold">
              <option value="1">Radius ≤ 1 km</option>
              <option value="2">Radius ≤ 2 km</option>
              <option value="3">Radius ≤ 3 km</option>
              <option value="5">Radius ≤ 5 km</option>
            </select>

            <select v-model="tipe" class="pk-input px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="">Semua Tipe</option>
              <option value="PUTRA">Putra</option>
              <option value="PUTRI">Putri</option>
              <option value="CAMPUR">Campur</option>
            </select>

            <select v-model="maxHarga" class="pk-input px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="">Semua Harga</option>
              <option value="750000">Maks 750rb</option>
              <option value="1000000">Maks 1 Juta</option>
              <option value="1500000">Maks 1,5 Juta</option>
              <option value="2000000">Maks 2 Juta</option>
            </select>

            <select v-model="kecamatan" class="pk-input px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="">Semua Kecamatan</option>
              <option v-for="kec in regionsData?.kecamatan || []" :key="kec" :value="kec">
                {{ kec }}
              </option>
            </select>

            <select v-model="kabupatenKota" class="pk-input px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
              <option value="">Semua Kab/Kota</option>
              <option v-for="kab in regionsData?.kabupatenKota || []" :key="kab" :value="kab">
                {{ kab }}
              </option>
            </select>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <label class="inline-flex items-center gap-1.5 font-medium cursor-pointer">
              <input v-model="tersediaOnly" type="checkbox" class="rounded text-emerald-600" />
              Ada kamar
            </label>
            <label class="inline-flex items-center gap-1.5 font-medium text-emerald-600 cursor-pointer">
              <input v-model="bebasBanjirOnly" type="checkbox" class="rounded text-emerald-600" />
              Bebas Banjir
            </label>
            <label class="inline-flex items-center gap-1.5 font-medium text-blue-600 cursor-pointer">
              <input v-model="aksesMobilOnly" type="checkbox" class="rounded text-blue-600" />
              Akses Mobil
            </label>
          </div>

          <div class="flex flex-wrap items-center gap-1">
            <button
              v-for="fac in regionsData?.facilities || []"
              :key="fac.id"
              type="button"
              class="px-2 py-0.5 rounded-full border text-[11px] transition cursor-pointer"
              :class="
                selectedFacilities.includes(fac.slug)
                  ? 'pk-btn-accent border-transparent font-semibold'
                  : 'pk-card bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
              "
              @click="toggleFacility(fac.slug)"
            >
              {{ fac.name }}
            </button>
          </div>
        </div>
      </div>

      <!-- Scrollable List -->
      <div class="pk-surface-muted flex-1 overflow-y-auto p-3 pb-24 lg:pb-3 space-y-2.5 bg-slate-50/70">
        <template v-if="pending">
          <div v-for="i in 5" :key="i" class="pk-card rounded-xl border border-slate-200 bg-white p-3 animate-pulse flex gap-3">
            <div class="w-24 h-24 rounded-lg bg-slate-200 shrink-0" />
            <div class="flex-1 space-y-2 py-1">
              <div class="h-4 w-3/4 bg-slate-200 rounded" />
              <div class="h-3 w-1/2 bg-slate-200 rounded" />
              <div class="h-4 w-1/3 bg-slate-200 rounded mt-3" />
            </div>
          </div>
        </template>

        <div v-else-if="kosts.length === 0" class="text-center py-12 px-4">
          <p class="text-sm font-semibold">Tidak ada kos yang sesuai filter</p>
          <p class="text-xs text-slate-500 mt-1">Coba perluas radius, geser peta, atau kurangi filter.</p>
          <button
            type="button"
            class="pk-btn-accent mt-3 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
            @click="resetFilters"
          >
            Tampilkan Semua Kos
          </button>
        </div>

        <KostCard
          v-for="kost in kosts"
          v-else
          :key="kost.id"
          :kost="kost"
          :active="kost.id === selectedId"
          :compared="compareList.some((c) => c.id === kost.id)"
          :landmark-name="selectedLandmark?.name"
          @select="handleSelectKost"
          @detail="(k) => (detailKost = k)"
          @toggle-compare="toggleCompare"
          @hover="(id) => (hoveredId = id)"
        />
      </div>

      <!-- Subtle Desktop Contribution Footer -->
      <div class="pk-surface pk-border hidden lg:flex px-4 py-2.5 bg-white border-t border-slate-200 items-center justify-between text-xs shrink-0">
        <span class="text-slate-500">Punya info kos di Palembang?</span>
        <NuxtLink to="/ajukan" class="pk-text-accent font-semibold hover:underline inline-flex items-center gap-1">
          <PlusCircle class="w-3.5 h-3.5" /> Ajukan Kos
        </NuxtLink>
      </div>
    </aside>

    <!-- Full-Height Interactive Map -->
    <section
      class="flex-1 min-h-0 h-full relative bg-slate-200"
      :class="mobileView === 'map' ? 'block' : 'hidden lg:block'"
    >
      <!-- Mobile Floating Search + Solution Chips Overlay -->
      <div class="lg:hidden absolute top-3 left-3 right-3 z-30 space-y-2 pointer-events-none">
        <div class="flex items-center gap-2 pointer-events-auto">
          <div class="relative flex-1">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="q"
              type="text"
              placeholder="Cari kos, Unsri, UMP, LRT..."
              class="pk-glass w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white/95 backdrop-blur shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <button
            type="button"
            aria-label="Toggle mode gelap"
            class="pk-glass inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-lg text-slate-700 shrink-0 cursor-pointer"
            @click="toggleDark"
          >
            <Sun v-if="isDark" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Filter kos"
            class="pk-glass inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white/95 backdrop-blur border border-slate-200 shadow-lg text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
            @click="mobileView = 'list'; showAdvanced = true"
          >
            <SlidersHorizontal class="w-3.5 h-3.5 text-emerald-600" />
            <span v-if="activeFilterCount > 0" class="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px]">
              {{ activeFilterCount }}
            </span>
          </button>
        </div>

        <div class="flex items-center gap-1.5 overflow-x-auto pointer-events-auto text-[11px] font-semibold pb-1">
          <button
            type="button"
            class="px-2.5 py-1 rounded-full shadow border shrink-0 cursor-pointer"
            :class="maxHarga === '1000000' ? 'pk-btn-accent border-transparent' : 'pk-glass bg-white/95 text-slate-700 border-slate-200'"
            @click="maxHarga = maxHarga === '1000000' ? '' : '1000000'"
          >
            ≤ 1 Juta
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full shadow border shrink-0 cursor-pointer"
            :class="bebasBanjirOnly ? 'pk-btn-accent border-transparent' : 'pk-glass bg-white/95 text-slate-700 border-slate-200'"
            @click="bebasBanjirOnly = !bebasBanjirOnly"
          >
            Bebas Banjir
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full shadow border shrink-0 cursor-pointer"
            :class="selectedLandmarkId === 'unsri-bukit' ? 'bg-amber-500 text-white border-amber-500' : 'pk-glass bg-white/95 text-slate-700 border-slate-200'"
            @click="toggleLandmarkChip('unsri-bukit')"
          >
            Dekat Unsri
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full shadow border shrink-0 cursor-pointer"
            :class="selectedLandmarkId === 'ump' ? 'bg-amber-500 text-white border-amber-500' : 'pk-glass bg-white/95 text-slate-700 border-slate-200'"
            @click="toggleLandmarkChip('ump')"
          >
            Dekat UMP
          </button>
        </div>
      </div>

      <!-- Desktop Top-Left Map Controls: Expand Sidebar + Map Style Switcher + Theme Customizer -->
      <div class="hidden lg:flex items-center gap-2 absolute top-3 left-3 z-20">
        <button
          v-if="sidebarCollapsed"
          type="button"
          class="pk-glass inline-flex items-center gap-1.5 h-9 px-3 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-md text-xs font-semibold text-slate-700 cursor-pointer"
          @click="sidebarCollapsed = false"
        >
          <PanelLeftOpen class="w-4 h-4 text-emerald-600" />
          Daftar ({{ kosts.length }})
        </button>

        <!-- Map Style Switcher -->
        <div class="pk-glass inline-flex items-center p-1 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-md text-[11px] font-semibold">
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition cursor-pointer"
            :class="mapStyle === 'standard' ? 'pk-btn-accent' : 'hover:bg-slate-100 dark:hover:bg-slate-800'"
            @click="setMapStyle('standard')"
          >
            <Globe class="w-3 h-3" /> Jalan
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition cursor-pointer"
            :class="mapStyle === 'satellite' ? 'pk-btn-accent' : 'hover:bg-slate-100 dark:hover:bg-slate-800'"
            @click="setMapStyle('satellite')"
          >
            <Satellite class="w-3 h-3" /> Satelit
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition cursor-pointer"
            :class="mapStyle === 'dark' ? 'pk-btn-accent' : 'hover:bg-slate-100 dark:hover:bg-slate-800'"
            @click="setMapStyle('dark')"
          >
            <Moon class="w-3 h-3" /> Gelap
          </button>
        </div>

        <!-- Dark Mode + Accent Switcher -->
        <div class="pk-glass inline-flex items-center gap-1.5 h-9 px-2.5 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-md">
          <button
            type="button"
            aria-label="Toggle mode gelap"
            title="Mode Gelap / Terang"
            class="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            @click="toggleDark"
          >
            <Sun v-if="isDark" class="w-3.5 h-3.5 text-amber-400" />
            <Moon v-else class="w-3.5 h-3.5 text-slate-600" />
          </button>
          <span class="w-px h-4 bg-slate-200 dark:bg-slate-700" />
          <button
            v-for="opt in accentOptions"
            :key="opt.id"
            type="button"
            :aria-label="`Tema ${opt.label}`"
            :title="opt.label"
            class="w-3.5 h-3.5 rounded-full transition cursor-pointer"
            :class="[opt.color, accent === opt.id ? 'ring-2 ring-offset-1 ring-slate-800 dark:ring-white scale-110' : 'opacity-70 hover:opacity-100']"
            @click="setAccent(opt.id)"
          />
        </div>
      </div>

      <!-- Desktop Floating Top-Right Action Pills (No Navbar) -->
      <div class="hidden lg:flex items-center gap-2 absolute top-3 right-3 z-20">
        <button
          type="button"
          class="pk-glass inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-md text-xs font-semibold text-slate-700 hover:border-emerald-300 transition cursor-pointer"
          @click="showAnalytics = true"
        >
          <BarChart3 class="w-3.5 h-3.5 text-emerald-600" />
          Statistik Harga
        </button>

        <NuxtLink
          to="/ajukan"
          class="pk-btn-accent inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full shadow-md text-xs font-semibold transition"
        >
          <PlusCircle class="w-3.5 h-3.5" />
          Ajukan Kos
        </NuxtLink>

        <NuxtLink
          v-if="loggedIn"
          to="/dashboard/kost"
          class="pk-glass inline-flex items-center h-9 px-3.5 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-md text-xs font-semibold text-slate-700 transition"
        >
          Kos Saya
        </NuxtLink>

        <NuxtLink
          v-if="user?.role === 'ADMIN'"
          to="/admin"
          class="inline-flex items-center h-9 px-3.5 rounded-full bg-amber-500 hover:bg-amber-600 text-white shadow-md text-xs font-semibold transition"
        >
          Admin
        </NuxtLink>
      </div>

      <!-- OSRM Route Info Card -->
      <div
        v-if="routeInfo"
        class="pk-glass absolute bottom-28 lg:bottom-16 left-3 sm:left-4 z-20 bg-white/95 backdrop-blur border border-emerald-300 rounded-2xl p-3 shadow-xl max-w-xs space-y-1 text-xs"
      >
        <div class="flex items-start justify-between gap-2">
          <p class="font-bold text-emerald-700 flex items-center gap-1">
            <Navigation class="w-3.5 h-3.5 shrink-0" />
            Rute Jalan Asli
          </p>
          <button
            type="button"
            aria-label="Tutup info rute"
            class="text-slate-400 hover:text-slate-700 cursor-pointer"
            @click="routeInfo = null"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>
        <p class="font-semibold truncate">{{ routeInfo.kostName }} → {{ routeInfo.landmarkName }}</p>
        <p class="text-[11px] text-slate-500">
          Jarak <strong>{{ routeInfo.distanceKm }} km</strong> • ~{{ routeInfo.motorMinutes }} mnt motor • ~{{ routeInfo.walkMinutes }} mnt jalan
        </p>
      </div>

      <ClientOnly>
        <LazyKostMap
          :kosts="kosts"
          :selected-id="selectedId"
          :hovered-id="hoveredId"
          :map-style="mapStyle"
          :sidebar-collapsed="sidebarCollapsed"
          :landmark="selectedLandmark"
          @select="handleSelectKost"
          @detail="(k) => (detailKost = k)"
          @search-bounds="(b) => (bounds = b)"
          @route-info="(info) => (routeInfo = info)"
        />
        <template #fallback>
          <div class="w-full h-full flex items-center justify-center text-sm text-slate-500">
            Memuat peta interaktif Palembang...
          </div>
        </template>
      </ClientOnly>

      <!-- Legend (Visible on Mobile & Desktop) -->
      <div class="pk-glass flex items-center gap-2.5 sm:gap-3 absolute bottom-16 lg:bottom-5 left-3 sm:left-4 z-20 bg-white/95 backdrop-blur px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-md border border-slate-200 text-[10px] sm:text-[11px] font-semibold text-slate-700">
        <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-blue-600" /> Putra</span>
        <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-pink-600" /> Putri</span>
        <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Campur</span>
      </div>
    </section>

    <!-- Floating Compare Bar -->
    <div
      v-if="compareList.length > 0"
      class="fixed bottom-16 lg:bottom-5 left-1/2 -translate-x-1/2 lg:left-[215px] z-30 flex items-center gap-2 px-3.5 py-2 rounded-full bg-amber-500 text-white shadow-xl text-xs font-semibold whitespace-nowrap"
    >
      <GitCompareArrows class="w-4 h-4" />
      <span>{{ compareList.length }}/3 dipilih</span>
      <button
        type="button"
        :disabled="compareList.length < 2"
        class="px-2.5 py-1 rounded-full bg-white text-amber-900 font-bold disabled:opacity-50 cursor-pointer"
        @click="showCompare = true"
      >
        Bandingkan
      </button>
      <button type="button" class="text-amber-100 hover:text-white underline cursor-pointer" @click="compareList = []">
        Reset
      </button>
    </div>

    <!-- Floating Mobile Map / List Toggle -->
    <div class="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 lg:hidden flex whitespace-nowrap rounded-full bg-slate-900/90 backdrop-blur p-1 shadow-xl border border-slate-700 text-xs font-semibold">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer whitespace-nowrap"
        :class="mobileView === 'map' ? 'pk-btn-accent' : 'text-slate-200'"
        @click="mobileView = 'map'"
      >
        <MapIcon class="w-3.5 h-3.5" /> Peta
      </button>
      <button
        type="button"
        class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full transition cursor-pointer whitespace-nowrap"
        :class="mobileView === 'list' ? 'pk-btn-accent' : 'text-slate-200'"
        @click="mobileView = 'list'"
      >
        <List class="w-3.5 h-3.5" /> Daftar ({{ kosts.length }})
      </button>
    </div>

    <KostDetailModal
      :kost="detailKost"
      :show-focus-map="true"
      @close="detailKost = null"
      @focus-map="handleFocusOnMap"
    />

    <KostCompareModal
      :open="showCompare"
      :kosts="compareList"
      :landmark-name="selectedLandmark?.name"
      @close="showCompare = false"
      @remove="(id) => (compareList = compareList.filter((c) => c.id !== id))"
      @open-detail="(k) => { showCompare = false; detailKost = k }"
    />

    <AnalyticsModal
      :open="showAnalytics"
      @close="showAnalytics = false"
      @select-kecamatan="handleSelectDistrictFromAnalytics"
    />

    <CommandPalette
      :open="showCommandPalette"
      :kosts="kosts"
      @close="showCommandPalette = false"
      @select-kost="(k) => { selectedId = k.id; detailKost = k }"
      @select-landmark="(id) => (selectedLandmarkId = id)"
      @open-analytics="showAnalytics = true"
      @set-map-style="(s) => setMapStyle(s)"
      @toggle-dark="toggleDark"
    />
  </div>
</template>
