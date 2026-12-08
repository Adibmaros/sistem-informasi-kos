<script setup lang="ts">
import { Search, SlidersHorizontal, Map as MapIcon, List, RotateCcw } from 'lucide-vue-next'
import type { KostItem } from '~/components/KostCard.vue'

const q = ref('')
const tipe = ref('')
const kabupatenKota = ref('')
const kecamatan = ref('')
const maxHarga = ref('')
const tersediaOnly = ref(false)
const selectedFacilities = ref<string[]>([])
const bounds = ref('')
const showAdvanced = ref(false)

const selectedId = ref<string | null>(null)
const mobileView = ref<'map' | 'list'>('map')

const { data: regionsData } = await useFetch('/api/regions')

const queryParams = computed(() => {
  const params: Record<string, string> = {}
  if (q.value.trim()) params.q = q.value.trim()
  if (tipe.value) params.tipe = tipe.value
  if (kabupatenKota.value) params.kabupatenKota = kabupatenKota.value
  if (kecamatan.value) params.kecamatan = kecamatan.value
  if (maxHarga.value) params.maxHarga = maxHarga.value
  if (tersediaOnly.value) params.tersediaOnly = 'true'
  if (selectedFacilities.value.length > 0) params.fasilitas = selectedFacilities.value.join(',')
  if (bounds.value) params.bounds = bounds.value
  return params
})

const { data: kostsRes, pending } = await useFetch<{ total: number; data: KostItem[] }>('/api/kosts', {
  query: queryParams,
  watch: [queryParams]
})

const kosts = computed(() => kostsRes.value?.data || [])

function toggleFacility(slug: string) {
  const idx = selectedFacilities.value.indexOf(slug)
  if (idx >= 0) selectedFacilities.value.splice(idx, 1)
  else selectedFacilities.value.push(slug)
}

function resetFilters() {
  q.value = ''
  tipe.value = ''
  kabupatenKota.value = ''
  kecamatan.value = ''
  maxHarga.value = ''
  tersediaOnly.value = false
  selectedFacilities.value = []
  bounds.value = ''
  selectedId.value = null
}

function handleSelectKost(kost: KostItem) {
  selectedId.value = kost.id
}
</script>

<template>
  <div class="flex-1 flex flex-col h-[calc(100vh-3.5rem)] overflow-hidden">
    <!-- Top Filter Bar -->
    <div class="bg-white border-b border-slate-200 px-4 py-2.5 shrink-0 z-30">
      <div class="max-w-screen-2xl mx-auto flex flex-wrap items-center gap-2">
        <!-- Search input -->
        <div class="relative flex-1 min-w-[200px] max-w-sm">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="q"
            type="text"
            placeholder="Cari nama kos, jalan, area (mis. Bukit, Jakabaring)..."
            class="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
          />
        </div>

        <!-- Tipe -->
        <select
          v-model="tipe"
          class="px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="">Semua Tipe</option>
          <option value="PUTRA">Khusus Putra</option>
          <option value="PUTRI">Khusus Putri</option>
          <option value="CAMPUR">Campur</option>
        </select>

        <!-- Harga Max -->
        <select
          v-model="maxHarga"
          class="px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="">Semua Harga</option>
          <option value="750000">Maks Rp 750rb</option>
          <option value="1000000">Maks Rp 1 Juta</option>
          <option value="1500000">Maks Rp 1,5 Juta</option>
          <option value="2000000">Maks Rp 2 Juta</option>
        </select>

        <!-- Kecamatan -->
        <select
          v-model="kecamatan"
          class="hidden sm:block px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
        >
          <option value="">Semua Kecamatan</option>
          <option v-for="kec in regionsData?.kecamatan || []" :key="kec" :value="kec">
            {{ kec }}
          </option>
        </select>

        <!-- Filter Lanjutan -->
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-medium transition cursor-pointer"
          :class="showAdvanced ? 'bg-emerald-50 border-emerald-300 text-emerald-700' : 'border-slate-300 text-slate-700 hover:bg-slate-50'"
          @click="showAdvanced = !showAdvanced"
        >
          <SlidersHorizontal class="w-4 h-4" />
          <span class="hidden sm:inline">Filter</span>
          <span
            v-if="selectedFacilities.length > 0 || tersediaOnly || kabupatenKota"
            class="w-2 h-2 rounded-full bg-emerald-600"
          />
        </button>

        <button
          v-if="q || tipe || maxHarga || kecamatan || kabupatenKota || tersediaOnly || selectedFacilities.length || bounds"
          type="button"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
          @click="resetFilters"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          Reset
        </button>

        <!-- Mobile Toggle Map / List -->
        <div class="ml-auto flex lg:hidden rounded-lg border border-slate-300 overflow-hidden text-xs font-semibold">
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 cursor-pointer"
            :class="mobileView === 'map' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'"
            @click="mobileView = 'map'"
          >
            <MapIcon class="w-3.5 h-3.5" /> Peta
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 cursor-pointer"
            :class="mobileView === 'list' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'"
            @click="mobileView = 'list'"
          >
            <List class="w-3.5 h-3.5" /> Daftar ({{ kosts.length }})
          </button>
        </div>
      </div>

      <!-- Advanced Filters Panel -->
      <div v-if="showAdvanced" class="max-w-screen-2xl mx-auto mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs">
        <select
          v-model="kabupatenKota"
          class="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white"
        >
          <option value="">Semua Kab/Kota</option>
          <option v-for="kab in regionsData?.kabupatenKota || []" :key="kab" :value="kab">
            {{ kab }}
          </option>
        </select>

        <label class="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
          <input v-model="tersediaOnly" type="checkbox" class="rounded text-emerald-600 focus:ring-emerald-500" />
          Hanya yang masih ada kamar
        </label>

        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-slate-500 font-medium">Fasilitas:</span>
          <button
            v-for="fac in regionsData?.facilities || []"
            :key="fac.id"
            type="button"
            class="px-2.5 py-1 rounded-full border transition cursor-pointer"
            :class="
              selectedFacilities.includes(fac.slug)
                ? 'bg-emerald-600 text-white border-emerald-600 font-semibold'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
            "
            @click="toggleFacility(fac.slug)"
          >
            {{ fac.name }}
          </button>
        </div>
      </div>
    </div>

    <!-- Main Split View -->
    <div class="flex-1 flex overflow-hidden relative">
      <!-- Left Sidebar List -->
      <aside
        class="w-full lg:w-[420px] xl:w-[460px] shrink-0 bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden"
        :class="mobileView === 'list' ? 'flex' : 'hidden lg:flex'"
      >
        <div class="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>
            Menampilkan <strong class="text-slate-900">{{ kosts.length }}</strong> kos
            <span v-if="bounds" class="text-emerald-700 font-medium">(di area peta)</span>
          </span>
          <span v-if="pending" class="text-emerald-600 font-medium">Memuat...</span>
        </div>

        <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
          <div v-if="!pending && kosts.length === 0" class="text-center py-12 px-4">
            <p class="text-sm font-semibold text-slate-700">Tidak ada kos yang sesuai filter</p>
            <p class="text-xs text-slate-500 mt-1">Coba geser peta, kurangi filter, atau ajukan data kos baru.</p>
            <button
              type="button"
              class="mt-3 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              @click="resetFilters"
            >
              Tampilkan Semua Kos
            </button>
          </div>

          <KostCard
            v-for="kost in kosts"
            :key="kost.id"
            :kost="kost"
            :active="kost.id === selectedId"
            @select="handleSelectKost"
          />
        </div>
      </aside>

      <!-- Right Interactive Map -->
      <section
        class="flex-1 relative bg-slate-200"
        :class="mobileView === 'map' ? 'block' : 'hidden lg:block'"
      >
        <ClientOnly>
          <LazyKostMap
            :kosts="kosts"
            :selected-id="selectedId"
            @select="handleSelectKost"
            @search-bounds="(b) => (bounds = b)"
          />
          <template #fallback>
            <div class="w-full h-full flex items-center justify-center text-sm text-slate-500">
              Memuat peta interaktif Palembang...
            </div>
          </template>
        </ClientOnly>

        <!-- Legend -->
        <div class="hidden sm:flex items-center gap-3 absolute bottom-6 left-4 z-20 bg-white/95 backdrop-blur px-3 py-1.5 rounded-full shadow-md border border-slate-200 text-[11px] font-semibold text-slate-700">
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-blue-600" /> Putra</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-pink-600" /> Putri</span>
          <span class="inline-flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Campur</span>
        </div>
      </section>
    </div>
  </div>
</template>
