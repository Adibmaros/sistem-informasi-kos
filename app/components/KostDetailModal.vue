<script setup lang="ts">
import {
  X,
  BedDouble,
  Bookmark,
  CheckCircle2,
  Flag,
  MapPin,
  MessageCircle,
  Navigation,
  Star,
  UserCheck,
  Share2,
  Check,
  Map as MapIcon,
  ShieldCheck,
  Car,
  Bike
} from 'lucide-vue-next'
import type { KostItem } from './KostCard.vue'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'

const props = defineProps<{
  kost: KostItem | null
  showFocusMap?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'focus-map', kost: KostItem): void
}>()

const { loggedIn } = useUserSession()
const { showToast } = useToast()
const copied = ref(false)

const detail = ref<any>(null)
const loadingDetail = ref(false)
const activeImage = ref('')

// Review state
const rating = ref(5)
const komentar = ref('')
const submittingReview = ref(false)
const reviewError = ref('')

// Bookmark state
const bookmarking = ref(false)

// Report state
const showReport = ref(false)
const reportAlasan = ref('Harga atau ketersediaan berubah')
const reportDetail = ref('')
const reportSuccess = ref('')
const submittingReport = ref(false)

async function loadDetail(slug: string) {
  loadingDetail.value = true
  try {
    const res = await $fetch<{ kost: any }>(`/api/kosts/${slug}`)
    detail.value = res.kost
    if (res.kost?.images?.length) {
      activeImage.value = res.kost.images[0].url
    }
  } finally {
    loadingDetail.value = false
  }
}

watch(
  () => props.kost,
  (val) => {
    detail.value = null
    showReport.value = false
    reportSuccess.value = ''
    reviewError.value = ''
    komentar.value = ''
    if (val) {
      activeImage.value = val.primaryImage
      loadDetail(val.slug)
    } else {
      activeImage.value = ''
    }
  },
  { immediate: true }
)

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.kost) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

const current = computed(() => detail.value || props.kost)

const images = computed(() => {
  if (detail.value?.images?.length) return detail.value.images
  if (props.kost) return [{ id: 'primary', url: props.kost.primaryImage }]
  return []
})

const googleMapsUrl = computed(() => {
  if (!current.value) return '#'
  return `https://www.google.com/maps/dir/?api=1&destination=${current.value.latitude},${current.value.longitude}`
})

const whatsappUrl = computed(() => {
  if (!detail.value?.kontakWa) return null
  let phone = String(detail.value.kontakWa).replace(/[^0-9]/g, '')
  if (phone.startsWith('0')) phone = `62${phone.slice(1)}`
  const text = encodeURIComponent(
    `Halo, saya tertarik dengan ${detail.value.nama} di PalembangKost. Apakah masih ada kamar tersedia?`
  )
  return `https://wa.me/${phone}?text=${text}`
})

async function copyShareLink() {
  if (!props.kost) return
  const url = `${window.location.origin}/kost/${props.kost.slug}`
  try {
    await navigator.clipboard.writeText(url)
    copied.value = true
    showToast('Link kos berhasil disalin!')
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    showToast('Gagal menyalin link', 'error')
  }
}

async function toggleBookmark() {
  if (!props.kost) return
  if (!loggedIn.value) {
    navigateTo('/login')
    return
  }
  bookmarking.value = true
  try {
    const res = await $fetch<{ isBookmarked: boolean }>(`/api/kosts/${props.kost.slug}/bookmark`, {
      method: 'POST'
    })
    if (detail.value) detail.value.isBookmarked = res.isBookmarked
    showToast(res.isBookmarked ? 'Kos disimpan ke favorit' : 'Kos dihapus dari favorit', 'info')
  } finally {
    bookmarking.value = false
  }
}

async function submitReview() {
  if (!props.kost) return
  reviewError.value = ''
  submittingReview.value = true
  try {
    await $fetch(`/api/kosts/${props.kost.slug}/reviews`, {
      method: 'POST',
      body: { rating: rating.value, komentar: komentar.value }
    })
    komentar.value = ''
    rating.value = 5
    await loadDetail(props.kost.slug)
    showToast('Ulasan Anda berhasil dikirim')
  } catch (err: any) {
    reviewError.value = err?.data?.statusMessage || 'Gagal mengirim ulasan'
  } finally {
    submittingReview.value = false
  }
}

async function submitReport() {
  if (!props.kost) return
  submittingReport.value = true
  reportSuccess.value = ''
  try {
    const res = await $fetch<{ message: string }>(`/api/kosts/${props.kost.slug}/report`, {
      method: 'POST',
      body: { alasan: reportAlasan.value, detail: reportDetail.value }
    })
    reportSuccess.value = res.message
    reportDetail.value = ''
    showToast('Laporan berhasil dikirim')
  } finally {
    submittingReport.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="kost && current"
      class="fixed inset-0 z-[1000] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
      @click.self="emit('close')"
    >
      <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-3xl max-h-[90dvh] flex flex-col overflow-hidden">
        <!-- Modal Header -->
        <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0 bg-white">
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="px-2 py-0.5 rounded text-[10px] font-bold uppercase shrink-0"
              :class="tipeBadgeClass(current.tipe)"
            >
              {{ tipeLabel(current.tipe) }}
            </span>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 truncate">{{ current.nama }}</h2>
            <CheckCircle2 v-if="current.isVerified" class="w-4 h-4 text-emerald-600 shrink-0" title="Terverifikasi" />
          </div>

          <div class="inline-flex items-center gap-1 shrink-0">
            <button
              v-if="showFocusMap"
              type="button"
              class="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer"
              @click="emit('focus-map', kost)"
            >
              <MapIcon class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">Lihat di Peta</span>
            </button>

            <button
              type="button"
              class="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Salin link kos"
              @click="copyShareLink"
            >
              <Check v-if="copied" class="w-3.5 h-3.5 text-emerald-600" />
              <Share2 v-else class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">{{ copied ? 'Disalin' : 'Bagikan' }}</span>
            </button>

            <button
              type="button"
              class="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Tutup detail"
              @click="emit('close')"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Scrollable Body -->
        <div class="flex-1 overflow-y-auto p-5 space-y-5">
          <!-- Gallery & Summary Grid -->
          <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div class="md:col-span-3 space-y-2">
              <div class="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img :src="activeImage || current.primaryImage" :alt="current.nama" class="w-full h-full object-cover" />
              </div>
              <div v-if="images.length > 1" class="flex gap-2 overflow-x-auto pb-1">
                <button
                  v-for="img in images"
                  :key="img.id"
                  type="button"
                  class="w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer"
                  :class="activeImage === img.url ? 'border-emerald-600' : 'border-transparent'"
                  @click="activeImage = img.url"
                >
                  <img :src="img.url" class="w-full h-full object-cover" />
                </button>
              </div>
            </div>

            <!-- Right Price & Actions Card -->
            <div class="md:col-span-2 flex flex-col justify-between bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-3">
              <div class="space-y-2.5">
                <div>
                  <p class="text-[11px] font-medium text-slate-500">Harga Sewa</p>
                  <p class="text-xl font-bold text-emerald-700">
                    {{ formatPriceRange(current.hargaMin, current.hargaMax, current.hargaCatatan) }}
                    <span v-if="current.hargaMin" class="text-xs font-normal text-slate-500">
                      /{{ current.periodeHarga === 'TAHUNAN' ? 'tahun' : 'bulan' }}
                    </span>
                  </p>
                </div>

                <div class="flex items-center gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded-lg border border-slate-200">
                  <BedDouble class="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>{{ current.kamarTersedia }}</strong> dari {{ current.totalKamar }} kamar tersedia
                  </span>
                </div>

                <p class="text-xs text-slate-600 flex items-start gap-1.5">
                  <MapPin class="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{{ current.alamat }}</span>
                </p>

                <div class="flex flex-wrap gap-1.5 pt-0.5">
                  <span
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
                    :class="current.bebasBanjir !== false ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'"
                  >
                    <ShieldCheck class="w-3 h-3" />
                    {{ current.bebasBanjir !== false ? 'Bebas Banjir' : 'Rawan Genangan' }}
                  </span>
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold">
                    <Car v-if="current.aksesJalan === 'MOBIL'" class="w-3 h-3 text-blue-600" />
                    <Bike v-else class="w-3 h-3 text-slate-600" />
                    {{ current.aksesJalan === 'MOBIL' ? 'Akses Mobil' : 'Lorong Motor' }}
                  </span>
                </div>
              </div>

              <div class="space-y-2 pt-2">
                <a
                  v-if="whatsappUrl"
                  :href="whatsappUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                >
                  <MessageCircle class="w-4 h-4" />
                  Hubungi via WhatsApp
                </a>
                <a
                  :href="googleMapsUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold transition"
                >
                  <Navigation class="w-3.5 h-3.5 text-emerald-600" />
                  Buka Rute Google Maps
                </a>
                <div class="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    class="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer"
                    :class="detail?.isBookmarked ? 'bg-amber-50 border-amber-300 text-amber-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'"
                    :disabled="bookmarking"
                    @click="toggleBookmark"
                  >
                    <Bookmark class="w-3.5 h-3.5" :class="detail?.isBookmarked ? 'fill-amber-500 text-amber-500' : ''" />
                    {{ detail?.isBookmarked ? 'Tersimpan' : 'Simpan' }}
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                    @click="showReport = !showReport"
                  >
                    <Flag class="w-3.5 h-3.5" />
                    Lapor
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Inline Report Form -->
          <form v-if="showReport" class="p-4 rounded-xl bg-red-50/70 border border-red-200 space-y-2.5" @submit.prevent="submitReport">
            <div class="flex items-center justify-between">
              <p class="text-xs font-bold text-red-800">Laporkan Data Tidak Akurat</p>
              <button type="button" class="text-xs text-slate-500 hover:text-slate-800 cursor-pointer" @click="showReport = false">
                Tutup
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select v-model="reportAlasan" class="px-3 py-1.5 text-xs rounded-lg border border-red-200 bg-white">
                <option>Harga atau ketersediaan berubah</option>
                <option>Titik koordinat peta tidak sesuai</option>
                <option>Kos sudah tutup / tidak beroperasi</option>
                <option>Duplikat data</option>
              </select>
              <input
                v-model="reportDetail"
                type="text"
                placeholder="Keterangan tambahan (opsional)..."
                class="px-3 py-1.5 text-xs rounded-lg border border-red-200 bg-white"
              />
            </div>
            <div class="flex items-center justify-between gap-2">
              <p v-if="reportSuccess" class="text-xs font-medium text-emerald-700">{{ reportSuccess }}</p>
              <span v-else />
              <button
                type="submit"
                :disabled="submittingReport"
                class="px-3.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
              >
                {{ submittingReport ? 'Mengirim...' : 'Kirim Laporan' }}
              </button>
            </div>
          </form>

          <!-- Loading Skeleton for Async Detail -->
          <div v-if="loadingDetail && !detail" class="space-y-3 animate-pulse">
            <div class="h-4 w-32 bg-slate-200 rounded" />
            <div class="h-12 w-full bg-slate-100 rounded-xl" />
            <div class="flex gap-2">
              <div class="h-6 w-20 bg-slate-200 rounded-full" />
              <div class="h-6 w-24 bg-slate-200 rounded-full" />
            </div>
          </div>

          <template v-else-if="detail">
            <div v-if="detail.deskripsi" class="space-y-1">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</h3>
              <p class="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{{ detail.deskripsi }}</p>
            </div>

            <div class="space-y-2">
              <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Fasilitas</h3>
              <div v-if="detail.facilities?.length" class="flex flex-wrap gap-1.5">
                <span
                  v-for="fac in detail.facilities"
                  :key="fac.id"
                  class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200"
                >
                  {{ fac.name }}
                </span>
              </div>
              <p v-else class="text-xs text-slate-500">Data fasilitas belum dilengkapi.</p>
            </div>

            <div v-if="detail.submittedByName" class="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <UserCheck class="w-4 h-4 text-slate-400" />
              <span>
                Kontributor: <strong class="text-slate-700">{{ detail.submittedByName }}</strong>
                <span v-if="detail.submittedByNim"> (NIM: {{ detail.submittedByNim }})</span>
              </span>
            </div>

            <!-- Reviews Section -->
            <div class="pt-3 border-t border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900">
                  Ulasan Penghuni ({{ detail.reviews?.length || 0 }})
                </h3>
                <div v-if="detail.avgRating" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
                  <Star class="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {{ detail.avgRating }} / 5
                </div>
              </div>

              <form v-if="loggedIn" class="space-y-2 bg-slate-50 p-3 rounded-xl border border-slate-200" @submit.prevent="submitReview">
                <div class="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <span>Rating:</span>
                  <select v-model.number="rating" class="px-2 py-1 rounded border border-slate-300 bg-white">
                    <option :value="5">5 - Sangat Bagus</option>
                    <option :value="4">4 - Bagus</option>
                    <option :value="3">3 - Cukup</option>
                    <option :value="2">2 - Kurang</option>
                    <option :value="1">1 - Buruk</option>
                  </select>
                </div>
                <textarea
                  v-model="komentar"
                  rows="2"
                  required
                  placeholder="Tulis ulasan Anda..."
                  class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
                <p v-if="reviewError" class="text-xs text-red-600">{{ reviewError }}</p>
                <button
                  type="submit"
                  :disabled="submittingReview"
                  class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                >
                  {{ submittingReview ? 'Mengirim...' : 'Kirim Ulasan' }}
                </button>
              </form>
              <p v-else class="text-xs text-slate-500">
                <NuxtLink to="/login" class="text-emerald-600 font-semibold hover:underline">Masuk</NuxtLink> untuk menulis ulasan.
              </p>

              <div v-if="detail.reviews?.length" class="space-y-2">
                <div v-for="rev in detail.reviews" :key="rev.id" class="p-3 rounded-xl border border-slate-100 bg-slate-50/70">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-slate-800">{{ rev.user.name }}</span>
                    <span class="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                      <Star class="w-3 h-3 fill-amber-500 text-amber-500" /> {{ rev.rating }}
                    </span>
                  </div>
                  <p class="mt-1 text-xs text-slate-600">{{ rev.komentar }}</p>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </Teleport>
</template>
