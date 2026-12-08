<script setup lang="ts">
import { BedDouble, MapPin, CheckCircle2, ShieldCheck, Car, GitCompareArrows, Check } from 'lucide-vue-next'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'
import { formatDistance } from '~/utils/palembang-landmarks'

export interface KostItem {
  id: string
  slug: string
  nama: string
  tipe: string
  alamat: string
  kabupatenKota: string
  kecamatan?: string | null
  latitude: number
  longitude: number
  totalKamar: number
  kamarTersedia: number
  hargaMin?: number | null
  hargaMax?: number | null
  hargaCatatan?: string | null
  periodeHarga: string
  bebasBanjir?: boolean
  aksesJalan?: string
  distanceKm?: number | null
  isVerified: boolean
  primaryImage: string
  facilities?: Array<{ id: string; name: string; slug: string }>
}

const props = defineProps<{
  kost: KostItem
  active?: boolean
  compared?: boolean
  landmarkName?: string
}>()

defineEmits<{
  (e: 'select', kost: KostItem): void
  (e: 'detail', kost: KostItem): void
  (e: 'toggle-compare', kost: KostItem): void
  (e: 'hover', id: string | null): void
}>()
</script>

<template>
  <article
    class="pk-card group rounded-xl border bg-white p-3 transition cursor-pointer hover:shadow-md"
    :class="active ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' : 'border-slate-200'"
    @click="$emit('select', kost)"
    @mouseenter="$emit('hover', kost.id)"
    @mouseleave="$emit('hover', null)"
  >
    <div class="flex gap-3">
      <div class="relative w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-slate-100">
        <img
          :src="kost.primaryImage"
          :alt="kost.nama"
          class="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          loading="lazy"
        />
        <span
          class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase"
          :class="tipeBadgeClass(kost.tipe)"
        >
          {{ tipeLabel(kost.tipe) }}
        </span>
      </div>

      <div class="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div class="flex items-start justify-between gap-1">
            <h3 class="font-semibold text-sm text-slate-900 truncate group-hover:text-emerald-700 transition">
              {{ kost.nama }}
            </h3>
            <CheckCircle2 v-if="kost.isVerified" class="w-4 h-4 text-emerald-600 shrink-0" title="Terverifikasi" />
          </div>

          <p class="mt-0.5 text-xs text-slate-500 flex items-center gap-1 truncate">
            <MapPin class="w-3 h-3 shrink-0 text-slate-400" />
            <span>{{ kost.kecamatan ? `${kost.kecamatan}, ` : '' }}{{ kost.kabupatenKota }}</span>
          </p>

          <div class="mt-1 flex flex-wrap items-center gap-1">
            <span
              v-if="kost.distanceKm != null"
              class="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold"
            >
              {{ formatDistance(kost.distanceKm) }}{{ landmarkName ? ` ke ${landmarkName}` : '' }}
            </span>
            <span
              v-if="kost.bebasBanjir !== false"
              class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-medium"
            >
              <ShieldCheck class="w-2.5 h-2.5" /> Bebas Banjir
            </span>
            <span
              v-if="kost.aksesJalan === 'MOBIL'"
              class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-medium"
            >
              <Car class="w-2.5 h-2.5" /> Akses Mobil
            </span>
          </div>
        </div>

        <div class="mt-2 flex items-end justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-bold text-emerald-700 truncate">
              {{ formatPriceRange(kost.hargaMin, kost.hargaMax, kost.hargaCatatan) }}
              <span v-if="kost.hargaMin" class="text-[11px] font-normal text-slate-500">/bln</span>
            </p>
            <p class="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <BedDouble class="w-3 h-3 text-slate-400" />
              <span>{{ kost.kamarTersedia }} dari {{ kost.totalKamar }} kamar</span>
            </p>
          </div>

          <div class="inline-flex items-center gap-1 shrink-0">
            <button
              type="button"
              :title="compared ? 'Hapus dari perbandingan' : 'Bandingkan kos'"
              class="inline-flex items-center gap-1 h-7 px-2 rounded-lg text-[11px] font-semibold transition cursor-pointer"
              :class="compared ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              @click.stop="$emit('toggle-compare', kost)"
            >
              <Check v-if="compared" class="w-3 h-3" />
              <GitCompareArrows v-else class="w-3 h-3" />
            </button>

            <button
              type="button"
              class="h-7 px-2.5 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white text-xs font-semibold text-slate-700 transition cursor-pointer"
              @click.stop="$emit('detail', kost)"
            >
              Detail
            </button>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
