<script setup lang="ts">
const props = defineProps<{
  latitude: number
  longitude: number
}>()

const emit = defineEmits<{
  (e: 'update:latitude', val: number): void
  (e: 'update:longitude', val: number): void
}>()

const mapEl = ref<HTMLDivElement | null>(null)
let map: any = null
let marker: any = null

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
  if (map) {
    map.remove()
    map = null
  }
})
</script>

<template>
  <div ref="mapEl" class="w-full h-72 rounded-xl overflow-hidden border border-slate-300 z-10" />
</template>
