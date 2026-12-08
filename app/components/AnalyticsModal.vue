<script setup lang="ts">
import { X, BarChart3, TrendingDown, TrendingUp, Building2, BedDouble } from 'lucide-vue-next'
import { formatRupiahFull } from '~/utils/format'

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'select-kecamatan', kecamatan: string): void
}>()

const { data, pending, execute } = useLazyFetch<any>('/api/analytics', {
  immediate: false
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && !data.value) {
      execute()
    }
  }
)

const maxAvgPrice = computed(() => {
  const list = data.value?.byKecamatan || []
  return Math.max(1, ...list.map((d: any) => d.avgHarga || 0))
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1050] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <BarChart3 class="w-4 h-4" />
            </span>
            <div>
              <h2 class="text-base sm:text-lg font-bold text-slate-900">Statistik &amp; Sebaran Harga Kos</h2>
              <p class="text-xs text-slate-500">Analisis WebGIS rata-rata harga kos per kecamatan di Palembang &amp; sekitar.</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Tutup statistik"
            class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-5 space-y-5">
          <div v-if="pending && !data" class="space-y-4 animate-pulse">
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div v-for="i in 4" :key="i" class="h-20 rounded-xl bg-slate-100" />
            </div>
            <div class="h-52 rounded-xl bg-slate-100" />
          </div>

          <template v-else-if="data">
            <!-- Summary Cards -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p class="text-[11px] text-slate-500 flex items-center gap-1">
                  <Building2 class="w-3.5 h-3.5 text-emerald-600" /> Total Kos
                </p>
                <p class="text-xl font-bold text-slate-900 mt-1">{{ data.summary.totalKost }}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <p class="text-[11px] text-slate-500 flex items-center gap-1">
                  <BedDouble class="w-3.5 h-3.5 text-blue-600" /> Kamar Tersedia
                </p>
                <p class="text-xl font-bold text-slate-900 mt-1">{{ data.summary.totalKamarTersedia }}</p>
              </div>
              <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <p class="text-[11px] text-emerald-700 flex items-center gap-1">
                  <TrendingDown class="w-3.5 h-3.5" /> Termurah Rata-rata
                </p>
                <p class="text-xs font-bold text-emerald-900 mt-1 truncate">
                  {{ data.summary.cheapestDistrict?.kecamatan || '-' }}
                </p>
                <p class="text-xs font-bold text-emerald-700">
                  {{ formatRupiahFull(data.summary.cheapestDistrict?.avgHarga) }}
                </p>
              </div>
              <div class="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200">
                <p class="text-[11px] text-amber-800 flex items-center gap-1">
                  <TrendingUp class="w-3.5 h-3.5" /> Tertinggi Rata-rata
                </p>
                <p class="text-xs font-bold text-amber-950 mt-1 truncate">
                  {{ data.summary.priciestDistrict?.kecamatan || '-' }}
                </p>
                <p class="text-xs font-bold text-amber-700">
                  {{ formatRupiahFull(data.summary.priciestDistrict?.avgHarga) }}
                </p>
              </div>
            </div>

            <!-- Bar Chart per Kecamatan -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between text-xs">
                <h3 class="font-bold text-slate-800">Rata-rata Harga &amp; Jumlah Kos per Kecamatan</h3>
                <span class="text-slate-400">Klik kecamatan untuk filter peta</span>
              </div>

              <div class="space-y-2">
                <button
                  v-for="d in data.byKecamatan"
                  :key="d.kecamatan"
                  type="button"
                  class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition cursor-pointer space-y-1.5"
                  @click="d.kecamatan !== 'Lainnya' && emit('select-kecamatan', d.kecamatan)"
                >
                  <div class="flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2 min-w-0">
                      <span class="font-bold text-slate-900 truncate">{{ d.kecamatan }}</span>
                      <span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold shrink-0">
                        {{ d.count }} kos • {{ d.kamarTersedia }} kamar
                      </span>
                    </div>
                    <span class="font-bold text-emerald-700 shrink-0">
                      {{ d.avgHarga ? formatRupiahFull(d.avgHarga) : '-' }}
                    </span>
                  </div>

                  <div class="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      class="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 transition-all duration-500"
                      :style="{ width: `${Math.max(6, Math.round((d.avgHarga / maxAvgPrice) * 100))}%` }"
                    />
                  </div>

                  <div class="flex items-center gap-3 text-[10px] text-slate-500">
                    <span>Putra: {{ d.putra }}</span>
                    <span>Putri: {{ d.putri }}</span>
                    <span>Campur: {{ d.campur }}</span>
                    <span v-if="d.minHarga" class="ml-auto">
                      Rentang: {{ formatRupiahFull(d.minHarga) }} – {{ formatRupiahFull(d.maxHarga) }}
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>
