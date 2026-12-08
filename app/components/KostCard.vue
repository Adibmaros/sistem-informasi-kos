<script setup lang="ts">
import { BedDouble, MapPin, CheckCircle2 } from 'lucide-vue-next'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'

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
  isVerified: boolean
  primaryImage: string
  facilities?: Array<{ id: string; name: string; slug: string }>
}

const props = defineProps<{
  kost: KostItem
  active?: boolean
}>()

defineEmits<{
  (e: 'select', kost: KostItem): void
}>()
</script>

<template>
  <article
    class="group rounded-xl border bg-white p-3 transition cursor-pointer hover:shadow-md"
    :class="active ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' : 'border-slate-200'"
    @click="$emit('select', kost)"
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
          <p class="mt-0.5 text-[11px] text-slate-400 line-clamp-1">
            {{ kost.alamat }}
          </p>
        </div>

        <div class="mt-2 flex items-end justify-between gap-2">
          <div>
            <p class="text-sm font-bold text-emerald-700">
              {{ formatPriceRange(kost.hargaMin, kost.hargaMax, kost.hargaCatatan) }}
              <span v-if="kost.hargaMin" class="text-[11px] font-normal text-slate-500">/bln</span>
            </p>
            <p class="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
              <BedDouble class="w-3 h-3 text-slate-400" />
              <span>{{ kost.kamarTersedia }} dari {{ kost.totalKamar }} kamar</span>
            </p>
          </div>

          <NuxtLink
            :to="`/kost/${kost.slug}`"
            class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white text-xs font-semibold text-slate-700 transition shrink-0"
            @click.stop
          >
            Detail
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>
