<script setup lang="ts">
import {
  ArrowLeft,
  BedDouble,
  Bookmark,
  CheckCircle2,
  Flag,
  MapPin,
  MessageCircle,
  Navigation,
  Star,
  UserCheck
} from 'lucide-vue-next'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'

const route = useRoute()
const slug = route.params.slug as string
const { loggedIn } = useUserSession()

const { data, refresh, error } = await useFetch<any>(`/api/kosts/${slug}`)
const kost = computed(() => data.value?.kost)

const activeImage = ref<string>('')
watchEffect(() => {
  if (kost.value?.images?.length && !activeImage.value) {
    activeImage.value = kost.value.images[0].url
  }
})

// Bookmark
const bookmarking = ref(false)
async function toggleBookmark() {
  if (!loggedIn.value) {
    navigateTo('/login')
    return
  }
  bookmarking.value = true
  try {
    const res = await $fetch<{ isBookmarked: boolean }>(`/api/kosts/${slug}/bookmark`, { method: 'POST' })
    if (kost.value) kost.value.isBookmarked = res.isBookmarked
  } finally {
    bookmarking.value = false
  }
}

// Review form
const rating = ref(5)
const komentar = ref('')
const submittingReview = ref(false)
const reviewError = ref('')

async function submitReview() {
  reviewError.value = ''
  submittingReview.value = true
  try {
    await $fetch(`/api/kosts/${slug}/reviews`, {
      method: 'POST',
      body: { rating: rating.value, komentar: komentar.value }
    })
    komentar.value = ''
    rating.value = 5
    await refresh()
  } catch (err: any) {
    reviewError.value = err?.data?.statusMessage || 'Gagal mengirim ulasan'
  } finally {
    submittingReview.value = false
  }
}

// Report modal
const showReport = ref(false)
const reportAlasan = ref('Harga atau ketersediaan berubah')
const reportDetail = ref('')
const reportSuccess = ref('')
const submittingReport = ref(false)

async function submitReport() {
  submittingReport.value = true
  reportSuccess.value = ''
  try {
    const res = await $fetch<{ message: string }>(`/api/kosts/${slug}/report`, {
      method: 'POST',
      body: { alasan: reportAlasan.value, detail: reportDetail.value }
    })
    reportSuccess.value = res.message
    reportDetail.value = ''
  } finally {
    submittingReport.value = false
  }
}

const googleMapsUrl = computed(() => {
  if (!kost.value) return '#'
  return `https://www.google.com/maps/dir/?api=1&destination=${kost.value.latitude},${kost.value.longitude}`
})

const whatsappUrl = computed(() => {
  if (!kost.value?.kontakWa) return null
  let phone = kost.value.kontakWa.replace(/[^0-9]/g, '')
  if (phone.startsWith('0')) phone = `62${phone.slice(1)}`
  const text = encodeURIComponent(`Halo, saya tertarik dengan ${kost.value.nama} di PalembangKost. Apakah masih ada kamar tersedia?`)
  return `https://wa.me/${phone}?text=${text}`
})
</script>

<template>
  <div class="max-w-6xl mx-auto w-full px-4 py-6">
    <NuxtLink to="/" class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-emerald-700 mb-4">
      <ArrowLeft class="w-4 h-4" /> Kembali ke Peta Kos
    </NuxtLink>

    <div v-if="error || !kost" class="bg-white rounded-2xl border border-slate-200 p-8 text-center">
      <h1 class="text-lg font-bold text-slate-900">Data kos tidak ditemukan</h1>
      <p class="text-sm text-slate-500 mt-1">Kos mungkin belum disetujui atau telah dihapus.</p>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left 2 columns: Gallery, Info, Facilities, Reviews -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Gallery -->
        <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div class="aspect-[16/9] bg-slate-100 relative">
            <img :src="activeImage || kost.images[0]?.url" :alt="kost.nama" class="w-full h-full object-cover" />
            <span
              class="absolute top-3 left-3 px-2.5 py-1 rounded-lg text-xs font-bold uppercase shadow-sm"
              :class="tipeBadgeClass(kost.tipe)"
            >
              Kos {{ tipeLabel(kost.tipe) }}
            </span>
          </div>
          <div v-if="kost.images.length > 1" class="p-3 flex gap-2 overflow-x-auto bg-slate-50 border-t border-slate-200">
            <button
              v-for="img in kost.images"
              :key="img.id"
              type="button"
              class="w-20 h-14 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer"
              :class="activeImage === img.url ? 'border-emerald-600' : 'border-transparent'"
              @click="activeImage = img.url"
            >
              <img :src="img.url" class="w-full h-full object-cover" />
            </button>
          </div>
        </div>

        <!-- Main Details -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <h1 class="text-xl sm:text-2xl font-bold text-slate-900">{{ kost.nama }}</h1>
                <CheckCircle2 v-if="kost.isVerified" class="w-5 h-5 text-emerald-600" title="Terverifikasi" />
              </div>
              <p class="mt-1 text-sm text-slate-600 flex items-center gap-1.5">
                <MapPin class="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{{ kost.alamat }}</span>
              </p>
              <p class="mt-1 text-xs text-slate-500">
                {{ kost.kecamatan ? `Kec. ${kost.kecamatan}, ` : '' }}{{ kost.kabupatenKota }}, {{ kost.provinsi }}
              </p>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition cursor-pointer"
                :class="kost.isBookmarked ? 'bg-amber-50 border-amber-300 text-amber-700' : 'border-slate-300 text-slate-700 hover:bg-slate-50'"
                :disabled="bookmarking"
                @click="toggleBookmark"
              >
                <Bookmark class="w-4 h-4" :class="kost.isBookmarked ? 'fill-amber-500 text-amber-500' : ''" />
                {{ kost.isBookmarked ? 'Tersimpan' : 'Simpan' }}
              </button>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                @click="showReport = true"
              >
                <Flag class="w-3.5 h-3.5" />
                Lapor
              </button>
            </div>
          </div>

          <div v-if="kost.deskripsi" class="pt-3 border-t border-slate-100">
            <h2 class="text-sm font-semibold text-slate-900 mb-1">Deskripsi</h2>
            <p class="text-sm text-slate-600 whitespace-pre-line leading-relaxed">{{ kost.deskripsi }}</p>
          </div>

          <!-- Facilities -->
          <div class="pt-3 border-t border-slate-100">
            <h2 class="text-sm font-semibold text-slate-900 mb-2.5">Fasilitas</h2>
            <div v-if="kost.facilities.length > 0" class="flex flex-wrap gap-2">
              <span
                v-for="fac in kost.facilities"
                :key="fac.id"
                class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200"
              >
                {{ fac.name }}
              </span>
            </div>
            <p v-else class="text-xs text-slate-500">Data fasilitas belum dilengkapi.</p>
          </div>

          <!-- Contributor Credit -->
          <div v-if="kost.submittedByName" class="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
            <UserCheck class="w-4 h-4 text-slate-400" />
            <span>
              Kontributor data: <strong class="text-slate-700">{{ kost.submittedByName }}</strong>
              <span v-if="kost.submittedByNim"> (NIM: {{ kost.submittedByNim }})</span>
            </span>
          </div>
        </div>

        <!-- Reviews -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-bold text-slate-900">
              Ulasan Penghuni ({{ kost.reviews.length }})
            </h2>
            <div v-if="kost.avgRating" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
              <Star class="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {{ kost.avgRating }} / 5
            </div>
          </div>

          <form v-if="loggedIn" class="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200" @submit.prevent="submitReview">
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
              placeholder="Bagikan pengalaman Anda tentang kebersihan, keamanan, atau lingkungan kos ini..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <p v-if="reviewError" class="text-xs text-red-600">{{ reviewError }}</p>
            <button
              type="submit"
              :disabled="submittingReview"
              class="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition cursor-pointer"
            >
              {{ submittingReview ? 'Mengirim...' : 'Kirim Ulasan' }}
            </button>
          </form>
          <p v-else class="text-xs text-slate-500">
            <NuxtLink to="/login" class="text-emerald-600 font-semibold hover:underline">Masuk</NuxtLink> untuk menulis ulasan.
          </p>

          <div class="space-y-3">
            <div v-for="rev in kost.reviews" :key="rev.id" class="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70">
              <div class="flex items-center justify-between text-xs">
                <span class="font-semibold text-slate-800">{{ rev.user.name }}</span>
                <span class="inline-flex items-center gap-0.5 text-amber-600 font-bold">
                  <Star class="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {{ rev.rating }}
                </span>
              </div>
              <p class="mt-1 text-sm text-slate-600">{{ rev.komentar }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Sidebar: Price, CTA, Mini Map -->
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 sticky top-20">
          <div>
            <p class="text-xs font-medium text-slate-500">Harga Sewa</p>
            <p class="text-2xl font-bold text-emerald-700 mt-0.5">
              {{ formatPriceRange(kost.hargaMin, kost.hargaMax, kost.hargaCatatan) }}
              <span v-if="kost.hargaMin" class="text-sm font-normal text-slate-500">
                /{{ kost.periodeHarga === 'TAHUNAN' ? 'tahun' : 'bulan' }}
              </span>
            </p>
          </div>

          <div class="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm">
            <BedDouble class="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p class="font-semibold text-slate-900">{{ kost.kamarTersedia }} kamar tersedia</p>
              <p class="text-xs text-slate-500">Dari total {{ kost.totalKamar }} kamar</p>
            </div>
          </div>

          <div class="space-y-2.5">
            <a
              v-if="whatsappUrl"
              :href="whatsappUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition shadow-sm"
            >
              <MessageCircle class="w-4 h-4" />
              Hubungi via WhatsApp
            </a>
            <a
              :href="googleMapsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition"
            >
              <Navigation class="w-4 h-4 text-emerald-600" />
              Buka Rute di Google Maps
            </a>
          </div>

          <div class="pt-2 border-t border-slate-100">
            <p class="text-xs font-semibold text-slate-700 mb-2">Titik Lokasi Peta</p>
            <ClientOnly>
              <LazyMapPicker :latitude="kost.latitude" :longitude="kost.longitude" />
            </ClientOnly>
            <p class="mt-1.5 text-[11px] text-slate-400">
              Koordinat: {{ kost.latitude }}, {{ kost.longitude }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Report Modal -->
    <div v-if="showReport" class="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl">
        <h3 class="text-base font-bold text-slate-900">Laporkan Data Kos</h3>
        <form class="space-y-3" @submit.prevent="submitReport">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Alasan</label>
            <select v-model="reportAlasan" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300">
              <option>Harga atau ketersediaan berubah</option>
              <option>Titik koordinat peta tidak sesuai</option>
              <option>Kos sudah tutup / tidak beroperasi</option>
              <option>Duplikat data</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Keterangan Tambahan</label>
            <textarea
              v-model="reportDetail"
              rows="3"
              placeholder="Tuliskan info terbaru jika ada..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
            />
          </div>
          <p v-if="reportSuccess" class="text-xs text-emerald-700 font-medium">{{ reportSuccess }}</p>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              @click="showReport = false"
            >
              Tutup
            </button>
            <button
              type="submit"
              :disabled="submittingReport"
              class="px-4 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              {{ submittingReport ? 'Mengirim...' : 'Kirim Laporan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
