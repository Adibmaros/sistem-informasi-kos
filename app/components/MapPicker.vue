<script setup lang="ts">
import { LocateFixed } from 'lucide-vue-next'

const props = defineProps<{
  latitude: number
  longitude: number
}>()

const emit = defineEmits<{
  (e: 'update:latitude', val: number): void
  (e: 'update:longitude', val: number): void
}>()

const mapEl = ref<HTMLDivElement | null>(null)
const locating = ref(false)
let map: any = null
let marker: any = null
let isUnmounted = false

function locateMe() {
  if (!navigator.geolocation || !map || !marker || isUnmounted) return
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (isUnmounted || !map || !marker) return
      const lat = Number(pos.coords.latitude.toFixed(6))
      const lng = Number(pos.coords.longitude.toFixed(6))
      map.stop()
      map.flyTo([lat, lng], 16, { duration: 0.6 })
      marker.setLatLng([lat, lng])
      emit('update:latitude', lat)
      emit('update:longitude', lng)
      locating.value = false
    },
    () => {
      locating.value = false
    },
    { enableHighAccuracy: true, timeout: 8000 }
  )
}

onMounted(async () => {
  if (!mapEl.value) return
  const L = (await import('leaflet')).default

  map = L.map(mapEl.value, {
    center: [props.latitude, props.longitude],
    zoom: 14
  })

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map)

  const icon = L.divIcon({
    className: 'kost-price-marker',
    html: '<div style="width:20px;height:20px;border-radius:9999px;background:#059669;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10]
  })

  marker = L.marker([props.latitude, props.longitude], { icon, draggable: true }).addTo(map)

  marker.on('dragend', () => {
    const pos = marker.getLatLng()
    emit('update:latitude', Number(pos.lat.toFixed(6)))
    emit('update:longitude', Number(pos.lng.toFixed(6)))
  })

  map.on('click', (e: any) => {
    const { lat, lng } = e.latlng
    marker.setLatLng([lat, lng])
    emit('update:latitude', Number(lat.toFixed(6)))
    emit('update:longitude', Number(lng.toFixed(6)))
  })
})

watch(
  () => [props.latitude, props.longitude],
  ([lat, lng]) => {
    if (marker && map) {
      marker.setLatLng([lat, lng])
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
</script>

<template>
  <div class="relative w-full h-72 rounded-xl overflow-hidden border border-slate-300">
    <div ref="mapEl" class="w-full h-full z-10" />
    <button
      type="button"
      aria-label="Gunakan lokasi saya"
      title="Gunakan Lokasi Saya"
      :disabled="locating"
      class="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-slate-700 text-xs font-semibold shadow-md border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
      @click="locateMe"
    >
      <LocateFixed class="w-3.5 h-3.5" :class="locating ? 'animate-pulse text-emerald-600' : ''" />
      <span>{{ locating ? 'Mencari...' : 'Lokasi Saya' }}</span>
    </button>
  </div>
</template>
