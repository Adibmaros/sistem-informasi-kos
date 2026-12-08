<script setup lang="ts">
import { X, Trash2, CheckCircle2, ShieldCheck, Car, Bike, Navigation, Eye } from 'lucide-vue-next'
import type { KostItem } from './KostCard.vue'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'
import { formatDistance } from '~/utils/palembang-landmarks'

defineProps<{
  open: boolean
  kosts: KostItem[]
  landmarkName?: string
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'remove', id: string): void
  (e: 'open-detail', kost: KostItem): void
}>()
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-[1050] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90dvh] flex flex-col overflow-hidden">
        <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900">Bandingkan Kos ({{ kosts.length }}/3)</h2>
            <p class="text-xs text-slate-500">Bandingkan harga, fasilitas, dan konteks lokal secara berdampingan.</p>
          </div>
          <button
            type="button"
            aria-label="Tutup perbandingan"
            class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            @click="emit('close')"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="flex-1 overflow-auto p-4 sm:p-5">
          <div v-if="kosts.length < 2" class="text-center py-10 text-sm text-slate-500">
            Pilih minimal 2 kos dari daftar untuk membandingkan.
          </div>

          <div v-else class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse min-w-[540px]">
              <thead>
                <tr class="border-b border-slate-200">
                  <th class="py-2.5 pr-4 text-slate-500 font-semibold w-36 align-top">Kriteria</th>
                  <th v-for="k in kosts" :key="k.id" class="py-2.5 px-3 align-top min-w-[180px]">
                    <div class="space-y-2">
                      <div class="relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <img :src="k.primaryImage" :alt="k.nama" class="w-full h-full object-cover" />
                        <button
                          type="button"
                          aria-label="Hapus dari perbandingan"
                          class="absolute top-1.5 right-1.5 p-1 rounded-md bg-white/90 text-slate-600 hover:text-red-600 shadow cursor-pointer"
                          @click="emit('remove', k.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div class="flex items-center gap-1">
                        <span class="font-bold text-sm text-slate-900 truncate">{{ k.nama }}</span>
                        <CheckCircle2 v-if="k.isVerified" class="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Tipe Kos</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase" :class="tipeBadgeClass(k.tipe)">
                      {{ tipeLabel(k.tipe) }}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Harga Sewa</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3 font-bold text-emerald-700 text-sm">
                    {{ formatPriceRange(k.hargaMin, k.hargaMax, k.hargaCatatan) }}
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Kamar Tersedia</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3 text-slate-800">
                    <strong>{{ k.kamarTersedia }}</strong> dari {{ k.totalKamar }} kamar
                  </td>
                </tr>
                <tr v-if="landmarkName">
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Jarak ke {{ landmarkName }}</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3 font-semibold text-amber-700">
                    {{ k.distanceKm != null ? formatDistance(k.distanceKm) : '-' }}
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Wilayah</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3 text-slate-700">
                    {{ k.kecamatan ? `${k.kecamatan}, ` : '' }}{{ k.kabupatenKota }}
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Kondisi Lingkungan</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3">
                    <span
                      class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                      :class="k.bebasBanjir !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'"
                    >
                      <ShieldCheck class="w-3 h-3" />
                      {{ k.bebasBanjir !== false ? 'Bebas Banjir' : 'Rawan Genangan' }}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600">Akses Jalan</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      <Car v-if="k.aksesJalan === 'MOBIL'" class="w-3 h-3 text-blue-600" />
                      <Bike v-else class="w-3 h-3 text-slate-600" />
                      {{ k.aksesJalan === 'MOBIL' ? 'Akses Mobil' : 'Lorong Motor' }}
                    </span>
                  </td>
                </tr>
                <tr>
                  <td class="py-2.5 pr-4 font-semibold text-slate-600 align-top">Fasilitas</td>
                  <td v-for="k in kosts" :key="k.id" class="py-2.5 px-3 align-top">
                    <div v-if="k.facilities?.length" class="flex flex-wrap gap-1">
                      <span
                        v-for="f in k.facilities"
                        :key="f.id"
                        class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium"
                      >
                        {{ f.name }}
                      </span>
                    </div>
                    <span v-else class="text-slate-400">-</span>
                  </td>
                </tr>
                <tr>
                  <td class="py-3 pr-4 font-semibold text-slate-600">Aksi</td>
                  <td v-for="k in kosts" :key="k.id" class="py-3 px-3">
                    <div class="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                        @click="emit('open-detail', k)"
                      >
                        <Eye class="w-3 h-3" /> Detail
                      </button>
                      <a
                        :href="`https://www.google.com/maps/dir/?api=1&destination=${k.latitude},${k.longitude}`"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold"
                      >
                        <Navigation class="w-3 h-3 text-emerald-600" /> Rute
                      </a>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
