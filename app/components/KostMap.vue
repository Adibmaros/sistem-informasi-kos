<script setup lang="ts">
import { LocateFixed, Search } from 'lucide-vue-next'
import type { KostItem } from './KostCard.vue'
import { formatPriceRange, formatRupiahShort, tipeLabel } from '~/utils/format'

const props = defineProps<{
  kosts: KostItem[]
  selectedId?: string | null
}>()

const emit = defineEmits<{
  (e: 'select', kost: KostItem): void
  (e: 'search-bounds', bounds: string): void
}>()

const mapContainer = ref<HTMLDivElement | null>(null)
const showSearchArea = ref(false)
const locating = ref(false)

let map: any = null
let clusterGroup: any = null
let LRef: any = null
const markerMap = new Map<string, any>()

function getPillClass(tipe: string, isActive: boolean): string {
  const base =
    tipe === 'PUTRA'
      ? 'kost-pill kost-pill--putra'
      : tipe === 'PUTRI'
        ? 'kost-pill kost-pill--putri'
        : 'kost-pill kost-pill--campur'
  return isActive ? `${base} is-active` : base
}

function renderMarkers() {
  if (!map || !clusterGroup || !LRef) return
  clusterGroup.clearLayers()
  markerMap.clear()

  for (const kost of props.kosts) {
    const isActive = kost.id === props.selectedId
    const label = formatRupiahShort(kost.hargaMin)

    const icon = LRef.divIcon({
      className: 'kost-price-marker',
      html: `<div class="${getPillClass(kost.tipe, isActive)}">${label}</div>`,
      iconSize: [0, 0],
      iconAnchor: [30, 14]
    })

    const marker = LRef.marker([kost.latitude, kost.longitude], { icon })

    const popupHtml = `
      <div style="min-width: 210px; font-family: system-ui, sans-serif;">
        <div style="font-size: 11px; font-weight: 700; color: #059669; text-transform: uppercase;">
          ${tipeLabel(kost.tipe)} • ${kost.kamarTersedia} kamar tersedia
        </div>
        <div style="font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px;">
          ${kost.nama}
        </div>
        <div style="font-size: 12px; color: #475569; margin-top: 2px;">
          ${kost.kecamatan ? `${kost.kecamatan}, ` : ''}${kost.kabupatenKota}
        </div>
        <div style="font-size: 13px; font-weight: 700; color: #047857; margin-top: 6px;">
          ${formatPriceRange(kost.hargaMin, kost.hargaMax, kost.hargaCatatan)}
        </div>
        <a href="/kost/${kost.slug}" style="display: inline-block; margin-top: 8px; padding: 5px 10px; background: #059669; color: #fff; border-radius: 6px; font-size: 12px; font-weight: 600; text-decoration: none;">
          Lihat Detail →
        </a>
      </div>
    `

    marker.bindPopup(popupHtml)
    marker.on('click', () => {
      emit('select', kost)
    })

    clusterGroup.addLayer(marker)
    markerMap.set(kost.id, marker)
  }
}

function handleSearchBounds() {
  if (!map) return
  const b = map.getBounds()
  const boundsStr = `${b.getNorth().toFixed(6)},${b.getSouth().toFixed(6)},${b.getEast().toFixed(6)},${b.getWest().toFixed(6)}`
  showSearchArea.value = false
  emit('search-bounds', boundsStr)
}

function handleLocateMe() {
  if (!navigator.geolocation || !map) return
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords
      map.flyTo([latitude, longitude], 15, { duration: 0.8 })
      if (LRef) {
        LRef.circleMarker([latitude, longitude], {
          radius: 8,
          fillColor: '#0284c7',
          color: '#ffffff',
          weight: 3,
          fillOpacity: 1
        })
          .addTo(map)
          .bindPopup('Lokasi Anda')
          .openPopup()
      }
      locating.value = false
    },
    () => {
      locating.value = false
    },
    { enableHighAccuracy: true, timeout: 8000 }
  )
}

onMounted(async () => {
  if (!mapContainer.value) return
  const L = (await import('leaflet')).default
  const { MarkerClusterGroup } = await import('leaflet.markercluster')
  LRef = L

  // Default center: Palembang
  map = L.map(mapContainer.value, {
    center: [-2.9909, 104.7566],
    zoom: 13,
    zoomControl: true
  })

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map)

  clusterGroup = new MarkerClusterGroup({
    maxClusterRadius: 45,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: false
  })
  map.addLayer(clusterGroup)

  map.on('moveend', () => {
    showSearchArea.value = true
  })

  renderMarkers()
})

watch(
  () => props.kosts,
  () => {
    renderMarkers()
  },
  { deep: true }
)

watch(
  () => props.selectedId,
  (newId) => {
    renderMarkers()
    if (newId && map) {
      const target = props.kosts.find((k) => k.id === newId)
      if (target) {
        map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 15), {
          duration: 0.5
        })
        const marker = markerMap.get(newId)
        if (marker) {
          setTimeout(() => marker.openPopup(), 300)
        }
      }
    }
  }
)

onBeforeUnmount(() => {
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div class="relative w-full h-full">
    <div ref="mapContainer" class="w-full h-full z-10" />

    <!-- Search this area floating button -->
    <button
      v-if="showSearchArea"
      type="button"
      class="absolute top-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-800 text-xs font-semibold shadow-lg border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
      @click="handleSearchBounds"
    >
      <Search class="w-3.5 h-3.5" />
      Cari di area peta ini
    </button>

    <!-- Locate me floating button -->
    <button
      type="button"
      title="Lokasi Saya"
      class="absolute bottom-6 right-3 z-20 p-2.5 rounded-xl bg-white text-slate-700 shadow-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
      :disabled="locating"
      @click="handleLocateMe"
    >
      <LocateFixed class="w-5 h-5" :class="locating ? 'animate-pulse text-emerald-600' : ''" />
    </button>
  </div>
</template>
