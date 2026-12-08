<script setup lang="ts">
import { LocateFixed, Search } from 'lucide-vue-next'
import type { KostItem } from './KostCard.vue'
import { formatPriceRange, formatRupiahShort, tipeLabel } from '~/utils/format'
import type { MapStyle } from '~/composables/useAppTheme'

export interface RouteInfoPayload {
  distanceKm: number
  motorMinutes: number
  walkMinutes: number
  kostName: string
  landmarkName: string
}

const props = defineProps<{
  kosts: KostItem[]
  selectedId?: string | null
  hoveredId?: string | null
  mapStyle?: MapStyle
  sidebarCollapsed?: boolean
  landmark?: { name: string; lat: number; lng: number; radiusKm?: number } | null
}>()

const emit = defineEmits<{
  (e: 'select', kost: KostItem): void
  (e: 'detail', kost: KostItem): void
  (e: 'search-bounds', bounds: string): void
  (e: 'route-info', info: RouteInfoPayload | null): void
}>()

const mapContainer = ref<HTMLDivElement | null>(null)
const showSearchArea = ref(false)
const locating = ref(false)

let map: any = null
let tileLayer: any = null
let clusterGroup: any = null
let LRef: any = null
let landmarkMarker: any = null
let landmarkCircle: any = null
let routeLine: any = null
let isUnmounted = false
const markerMap = new Map<string, any>()

function safeFlyTo(lat: number, lng: number, zoom: number, duration = 0.5) {
  if (isUnmounted || !map || !mapContainer.value || mapContainer.value.offsetParent === null) return
  if (!map.getPane('mapPane')) return
  try {
    map.stop()
    map.flyTo([lat, lng], zoom, { duration })
  } catch {
    // Ignore transient Leaflet animation errors during unmount/HMR
  }
}

function applyTileLayer() {
  if (!map || !LRef || isUnmounted) return
  if (tileLayer) {
    tileLayer.remove()
    tileLayer = null
  }

  const style = props.mapStyle || 'standard'
  if (style === 'satellite') {
    tileLayer = LRef.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
        maxZoom: 19
      }
    ).addTo(map)
  } else {
    tileLayer = LRef.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }).addTo(map)
  }
}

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
  if (!map || !clusterGroup || !LRef || isUnmounted) return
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
        <button type="button" data-kost-detail="${kost.id}" style="display: inline-block; margin-top: 8px; padding: 5px 10px; background: #059669; color: #fff; border: none; border-radius: 6px; font-size: 12px; font-weight: 600; cursor: pointer;">
          Lihat Detail →
        </button>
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

function clearRoute() {
  if (routeLine) {
    routeLine.remove()
    routeLine = null
  }
  emit('route-info', null)
}

async function drawRouteIfReady() {
  if (!map || !LRef || isUnmounted) return
  if (!props.landmark || !props.selectedId) {
    clearRoute()
    return
  }

  const kost = props.kosts.find((k) => k.id === props.selectedId)
  if (!kost) {
    clearRoute()
    return
  }

  if (routeLine) {
    routeLine.remove()
    routeLine = null
  }

  const lm = props.landmark
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${kost.longitude},${kost.latitude};${lm.lng},${lm.lat}?overview=full&geometries=geojson`
    )
    const json = await res.json()
    if (isUnmounted || !map) return

    const route = json?.routes?.[0]
    if (route?.geometry?.coordinates?.length) {
      const latLngs = route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng])
      routeLine = LRef.polyline(latLngs, {
        color: '#059669',
        weight: 4,
        opacity: 0.88
      }).addTo(map)

      const distanceKm = Number((route.distance / 1000).toFixed(2))
      const motorMinutes = Math.max(1, Math.round(route.duration / 60))
      const walkMinutes = Math.max(1, Math.round((distanceKm / 4.5) * 60))

      emit('route-info', {
        distanceKm,
        motorMinutes,
        walkMinutes,
        kostName: kost.nama,
        landmarkName: lm.name
      })
      return
    }
  } catch {
    // Fallback to straight dashed line if OSRM is unreachable
  }

  if (isUnmounted || !map) return
  routeLine = LRef.polyline(
    [
      [kost.latitude, kost.longitude],
      [lm.lat, lm.lng]
    ],
    {
      color: '#d97706',
      weight: 3,
      dashArray: '6, 6',
      opacity: 0.85
    }
  ).addTo(map)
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
      if (isUnmounted || !map) return
      const { latitude, longitude } = pos.coords
      safeFlyTo(latitude, longitude, 15, 0.8)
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

  map = L.map(mapContainer.value, {
    center: [-2.9909, 104.7566],
    zoom: 13,
    zoomControl: false
  })
  L.control.zoom({ position: 'bottomright' }).addTo(map)

  applyTileLayer()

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
  renderLandmark()
})

function renderLandmark() {
  if (!map || !LRef || isUnmounted) return
  if (landmarkMarker) {
    landmarkMarker.remove()
    landmarkMarker = null
  }
  if (landmarkCircle) {
    landmarkCircle.remove()
    landmarkCircle = null
  }

  const lm = props.landmark
  if (!lm) {
    clearRoute()
    return
  }

  const icon = LRef.divIcon({
    className: 'kost-price-marker',
    html: `<div style="display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:9999px;background:#f59e0b;color:#fff;font-size:11px;font-weight:700;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.3);white-space:nowrap;">★ ${lm.name}</div>`,
    iconSize: [0, 0],
    iconAnchor: [40, 14]
  })

  landmarkMarker = LRef.marker([lm.lat, lm.lng], { icon }).addTo(map)
  if (lm.radiusKm && lm.radiusKm > 0) {
    landmarkCircle = LRef.circle([lm.lat, lm.lng], {
      radius: lm.radiusKm * 1000,
      color: '#d97706',
      weight: 1.5,
      fillColor: '#f59e0b',
      fillOpacity: 0.1
    }).addTo(map)
  }

  safeFlyTo(lm.lat, lm.lng, 14, 0.7)
  drawRouteIfReady()
}

watch(() => props.mapStyle, applyTileLayer)

watch(
  () => props.sidebarCollapsed,
  () => {
    setTimeout(() => {
      if (!isUnmounted && map) map.invalidateSize()
    }, 260)
  }
)

watch(
  () => props.hoveredId,
  (newId, oldId) => {
    if (oldId) {
      const oldEl = markerMap.get(oldId)?.getElement?.()?.querySelector('.kost-pill')
      oldEl?.classList.remove('is-hovered')
    }
    if (newId) {
      const newEl = markerMap.get(newId)?.getElement?.()?.querySelector('.kost-pill')
      newEl?.classList.add('is-hovered')
    }
  }
)

watch(
  () => props.landmark,
  () => {
    renderLandmark()
  },
  { deep: true }
)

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
    drawRouteIfReady()
    if (newId && map && !isUnmounted) {
      const target = props.kosts.find((k) => k.id === newId)
      if (target) {
        safeFlyTo(target.latitude, target.longitude, Math.max(map.getZoom(), 15), 0.5)
        const marker = markerMap.get(newId)
        if (marker) {
          setTimeout(() => {
            if (!isUnmounted && map) marker.openPopup()
          }, 300)
        }
      }
    }
  }
)

onBeforeUnmount(() => {
  isUnmounted = true
  if (map) {
    map.stop()
    map.off()
    map.remove()
    map = null
  }
})

function handleMapClick(e: MouseEvent) {
  const btn = (e.target as HTMLElement | null)?.closest('[data-kost-detail]') as HTMLElement | null
  if (!btn) return
  const id = btn.getAttribute('data-kost-detail')
  const found = props.kosts.find((k) => k.id === id)
  if (found) emit('detail', found)
}
</script>

<template>
  <div
    class="relative w-full h-full"
    :class="mapStyle === 'dark' ? 'leaflet-dark-tiles' : ''"
    @click="handleMapClick"
  >
    <div ref="mapContainer" class="w-full h-full z-10" />

    <!-- Search this area floating button -->
    <button
      v-if="showSearchArea"
      type="button"
      class="absolute top-28 lg:top-3 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-slate-800 text-xs font-semibold shadow-lg border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer whitespace-nowrap"
      @click="handleSearchBounds"
    >
      <Search class="w-3.5 h-3.5" />
      Cari di area peta ini
    </button>

    <!-- Locate me floating button -->
    <button
      type="button"
      aria-label="Lokasi saya"
      title="Lokasi Saya"
      class="absolute bottom-24 right-2.5 z-20 p-2 rounded-lg bg-white text-slate-700 shadow-md border border-slate-300 hover:bg-slate-50 transition cursor-pointer"
      :disabled="locating"
      @click="handleLocateMe"
    >
      <LocateFixed class="w-4 h-4" :class="locating ? 'animate-pulse text-emerald-600' : ''" />
    </button>
  </div>
</template>
