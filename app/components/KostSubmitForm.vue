<script setup lang="ts">
import {
  UploadCloud,
  MapPin,
  CheckCircle,
  ShieldCheck,
  Car,
  Bike,
  Lightbulb,
  BedDouble,
  X,
  ArrowRight
} from 'lucide-vue-next'
import { formatPriceRange, tipeBadgeClass, tipeLabel } from '~/utils/format'

const props = withDefaults(
  defineProps<{
    successRedirectPath?: string
    successRedirectLabel?: string
  }>(),
  {
    successRedirectPath: '/dashboard/kost',
    successRedirectLabel: 'Ke Kos Saya'
  }
)

const { showToast } = useToast()
const { data: regionsData } = await useFetch('/api/regions')

const initialForm = () => ({
  nama: '',
  tipe: 'CAMPUR' as 'PUTRA' | 'PUTRI' | 'CAMPUR',
  deskripsi: '',
  alamat: '',
  provinsi: 'Sumatera Selatan',
  kabupatenKota: 'Kota Palembang',
  kecamatan: '',
  latitude: -2.9909,
  longitude: 104.7566,
  totalKamar: 10,
  kamarTersedia: 5,
  hargaMin: 900000,
  hargaMax: 900000,
  periodeHarga: 'BULANAN' as 'BULANAN' | 'TAHUNAN',
  kontakWa: '',
  bebasBanjir: true,
  aksesJalan: 'MOTOR' as 'MOBIL' | 'MOTOR',
  facilityIds: [] as string[],
  imageUrls: [] as string[]
})

const form = reactive(initialForm())

const uploading = ref(false)
const submitting = ref(false)
const error = ref('')
const successMsg = ref('')

const previewImage = computed(() => {
  if (form.imageUrls.length > 0) return form.imageUrls[0]
  if (form.tipe === 'PUTRA') return '/images/kost-putra.svg'
  if (form.tipe === 'PUTRI') return '/images/kost-putri.svg'
  return '/images/kost-campur.svg'
})

async function handleFileUpload(e: Event) {
  const input = e.target as HTMLInputElement
  const files = input.files
  if (!files || files.length === 0) return

  uploading.value = true
  error.value = ''
  try {
    for (const file of Array.from(files)) {
      const fd = new FormData()
      fd.append('file', file)
      const res = await $fetch<{ url: string }>('/api/upload', {
        method: 'POST',
        body: fd
      })
      form.imageUrls.push(res.url)
    }
    showToast('Foto berhasil diunggah')
  } catch (err: any) {
    const msg = err?.data?.statusMessage || 'Gagal mengunggah gambar'
    error.value = msg
    showToast(msg, 'error')
  } finally {
    uploading.value = false
    input.value = ''
  }
}

function removeImage(idx: number) {
  form.imageUrls.splice(idx, 1)
}

function resetForm() {
  Object.assign(form, initialForm())
  successMsg.value = ''
  error.value = ''
}

async function handleSubmit() {
  error.value = ''
  successMsg.value = ''
  submitting.value = true
  try {
    const res = await $fetch<{ message: string }>('/api/kosts', {
      method: 'POST',
      body: form
    })
    successMsg.value = res.message
    showToast(res.message)
    if (import.meta.client) {
      const confetti = (await import('canvas-confetti')).default
      confetti({ particleCount: 70, spread: 65, origin: { y: 0.65 } })
    }
  } catch (err: any) {
    const msg = err?.data?.statusMessage || 'Gagal mengirim data kos'
    error.value = msg
    showToast(msg, 'error')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <!-- Left Form Sections -->
    <form class="lg:col-span-8 space-y-5" @submit.prevent="handleSubmit">
      <!-- Success Banner -->
      <div v-if="successMsg" class="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div class="flex items-start gap-3">
          <CheckCircle class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p class="text-sm font-bold">{{ successMsg }}</p>
            <p class="text-xs text-emerald-700 mt-0.5">Data telah tersimpan di sistem PalembangKost.</p>
          </div>
        </div>
        <div class="inline-flex items-center gap-2 text-xs font-semibold">
          <NuxtLink :to="props.successRedirectPath" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700">
            {{ props.successRedirectLabel }}
          </NuxtLink>
          <button type="button" class="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 cursor-pointer" @click="resetForm">
            Tambah Lagi
          </button>
        </div>
      </div>

      <!-- Section 1: Informasi Dasar -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">1</span>
          <h2 class="text-base font-bold text-slate-900">Informasi Dasar</h2>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Kos *</label>
          <input
            v-model="form.nama"
            type="text"
            required
            placeholder="Contoh: Kost Agung Jakabaring Palembang"
            class="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-2">Tipe Penghuni *</label>
          <div class="grid grid-cols-3 gap-2.5 text-xs">
            <button
              type="button"
              class="p-3 rounded-xl border text-center font-semibold transition cursor-pointer"
              :class="form.tipe === 'PUTRA' ? 'bg-blue-50 border-blue-500 text-blue-800 ring-2 ring-blue-500/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
              @click="form.tipe = 'PUTRA'"
            >
              Khusus Putra
            </button>
            <button
              type="button"
              class="p-3 rounded-xl border text-center font-semibold transition cursor-pointer"
              :class="form.tipe === 'PUTRI' ? 'bg-pink-50 border-pink-500 text-pink-800 ring-2 ring-pink-500/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
              @click="form.tipe = 'PUTRI'"
            >
              Khusus Putri
            </button>
            <button
              type="button"
              class="p-3 rounded-xl border text-center font-semibold transition cursor-pointer"
              :class="form.tipe === 'CAMPUR' ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/20' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
              @click="form.tipe = 'CAMPUR'"
            >
              Campur
            </button>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Deskripsi &amp; Peraturan Kos</label>
          <textarea
            v-model="form.deskripsi"
            rows="3"
            placeholder="Ceritakan suasana kos, jarak ke kampus/LRT, jam malam, atau aturan penting lainnya..."
            class="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
      </div>

      <!-- Section 2: Lokasi & Titik Peta -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">2</span>
          <h2 class="text-base font-bold text-slate-900">Lokasi &amp; Titik Peta</h2>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Alamat Lengkap *</label>
          <textarea
            v-model="form.alamat"
            rows="2"
            required
            placeholder="Jl. Panca Usaha No. 5, Lorong Halim I, 5 Ulu..."
            class="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Provinsi</label>
            <input v-model="form.provinsi" type="text" required class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kabupaten / Kota</label>
            <input v-model="form.kabupatenKota" type="text" required class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kecamatan</label>
            <input v-model="form.kecamatan" type="text" placeholder="Contoh: Ilir Barat I" class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
            <MapPin class="w-3.5 h-3.5 text-emerald-600" />
            Klik peta, geser marker, atau tekan <strong>Lokasi Saya</strong> untuk pin otomatis
          </label>
          <ClientOnly>
            <LazyMapPicker v-model:latitude="form.latitude" v-model:longitude="form.longitude" />
          </ClientOnly>
          <div class="grid grid-cols-2 gap-3 mt-2">
            <div>
              <span class="text-[10px] font-semibold text-slate-400 uppercase">Latitude</span>
              <input v-model.number="form.latitude" type="number" step="0.000001" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50" />
            </div>
            <div>
              <span class="text-[10px] font-semibold text-slate-400 uppercase">Longitude</span>
              <input v-model.number="form.longitude" type="number" step="0.000001" class="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50" />
            </div>
          </div>
        </div>
      </div>

      <!-- Section 3: Harga, Kamar & Kondisi Lokal -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">3</span>
          <h2 class="text-base font-bold text-slate-900">Harga, Kamar &amp; Kondisi Lokal</h2>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Total Kamar</label>
            <input v-model.number="form.totalKamar" type="number" min="1" required class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kamar Tersedia</label>
            <input v-model.number="form.kamarTersedia" type="number" min="0" required class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Harga Min (Rp)</label>
            <input v-model.number="form.hargaMin" type="number" step="50000" class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Harga Max (Rp)</label>
            <input v-model.number="form.hargaMax" type="number" step="50000" class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp Pemilik</label>
            <input v-model="form.kontakWa" type="text" placeholder="081234567890" class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Periode Pembayaran</label>
            <select v-model="form.periodeHarga" class="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white">
              <option value="BULANAN">Per Bulan</option>
              <option value="TAHUNAN">Per Tahun</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <p class="text-xs font-semibold text-slate-700">Akses Jalan</p>
            <div class="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border font-semibold transition cursor-pointer"
                :class="form.aksesJalan === 'MOTOR' ? 'bg-white border-emerald-500 text-emerald-700 shadow-sm' : 'border-slate-200 text-slate-600'"
                @click="form.aksesJalan = 'MOTOR'"
              >
                <Bike class="w-3.5 h-3.5" /> Lorong Motor
              </button>
              <button
                type="button"
                class="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border font-semibold transition cursor-pointer"
                :class="form.aksesJalan === 'MOBIL' ? 'bg-white border-blue-500 text-blue-700 shadow-sm' : 'border-slate-200 text-slate-600'"
                @click="form.aksesJalan = 'MOBIL'"
              >
                <Car class="w-3.5 h-3.5" /> Masuk Mobil
              </button>
            </div>
          </div>

          <label class="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p class="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <ShieldCheck class="w-4 h-4 text-emerald-600" />
                Area Bebas Banjir
              </p>
              <p class="text-[11px] text-slate-500 mt-0.5">Centang jika aman dari genangan saat hujan deras.</p>
            </div>
            <input v-model="form.bebasBanjir" type="checkbox" class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500" />
          </label>
        </div>
      </div>

      <!-- Section 4: Fasilitas & Galeri Foto -->
      <div class="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div class="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <span class="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">4</span>
          <h2 class="text-base font-bold text-slate-900">Fasilitas &amp; Galeri Foto</h2>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-2">Fasilitas Tersedia</label>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="fac in regionsData?.facilities || []"
              :key="fac.id"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition"
              :class="form.facilityIds.includes(fac.id) ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
            >
              <input v-model="form.facilityIds" type="checkbox" :value="fac.id" class="hidden" />
              {{ fac.name }}
            </label>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5">Foto Kos (Opsional, maks 5MB/foto)</label>
          <label class="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-xl hover:border-emerald-500 cursor-pointer transition bg-slate-50/70">
            <UploadCloud class="w-7 h-7 text-emerald-600 mb-1.5" />
            <span class="text-xs font-semibold text-slate-700">
              {{ uploading ? 'Mengunggah ke Supabase Storage...' : 'Klik untuk pilih foto (JPG/PNG/WEBP)' }}
            </span>
            <span class="text-[11px] text-slate-400 mt-0.5">Bisa memilih lebih dari 1 foto sekaligus</span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleFileUpload" />
          </label>

          <div v-if="form.imageUrls.length > 0" class="mt-3 flex flex-wrap gap-2.5">
            <div v-for="(url, idx) in form.imageUrls" :key="url" class="relative w-24 h-20 rounded-xl overflow-hidden border border-slate-200">
              <img :src="url" class="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Hapus foto"
                class="absolute top-1 right-1 p-0.5 rounded-full bg-slate-900/75 text-white hover:bg-red-600 cursor-pointer"
                @click="removeImage(idx)"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <p v-if="error" class="text-xs text-red-600 font-medium">{{ error }}</p>

        <div class="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
          <p class="text-xs text-slate-500">Pastikan koordinat dan harga sudah sesuai sebelum dikirim.</p>
          <button
            type="submit"
            :disabled="submitting || uploading"
            class="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition shadow-sm cursor-pointer disabled:opacity-60"
          >
            {{ submitting ? 'Mengirim Data...' : 'Simpan & Kirim Data Kos' }}
            <ArrowRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>

    <!-- Right Sticky Live Preview & Tips -->
    <aside class="lg:col-span-4 lg:sticky lg:top-6 space-y-4">
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Pratinjau Kartu Kos</p>
          <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Live Preview</span>
        </div>

        <div class="rounded-xl border border-slate-200 p-3 bg-slate-50/50 space-y-2.5">
          <div class="relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-100">
            <img :src="previewImage" :alt="form.nama || 'Preview Kos'" class="w-full h-full object-cover" />
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase" :class="tipeBadgeClass(form.tipe)">
              {{ tipeLabel(form.tipe) }}
            </span>
          </div>

          <div>
            <h3 class="font-bold text-sm text-slate-900 truncate">
              {{ form.nama || 'Nama Kos Anda' }}
            </h3>
            <p class="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
              <MapPin class="w-3 h-3 shrink-0 text-slate-400" />
              <span>{{ form.kecamatan ? `${form.kecamatan}, ` : '' }}{{ form.kabupatenKota || 'Kota Palembang' }}</span>
            </p>
          </div>

          <div class="flex flex-wrap gap-1">
            <span v-if="form.bebasBanjir" class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
              <ShieldCheck class="w-2.5 h-2.5" /> Bebas Banjir
            </span>
            <span v-if="form.aksesJalan === 'MOBIL'" class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-semibold">
              <Car class="w-2.5 h-2.5" /> Akses Mobil
            </span>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-200/70">
            <p class="text-sm font-bold text-emerald-700">
              {{ formatPriceRange(form.hargaMin, form.hargaMax) }}
              <span v-if="form.hargaMin" class="text-[11px] font-normal text-slate-500">
                /{{ form.periodeHarga === 'TAHUNAN' ? 'thn' : 'bln' }}
              </span>
            </p>
            <span class="text-[11px] text-slate-500 inline-flex items-center gap-1">
              <BedDouble class="w-3.5 h-3.5 text-slate-400" />
              {{ form.kamarTersedia }}/{{ form.totalKamar }}
            </span>
          </div>
        </div>
      </div>

      <div class="bg-emerald-950 text-emerald-50 rounded-2xl p-5 space-y-3 shadow-sm">
        <h3 class="text-sm font-bold flex items-center gap-2 text-emerald-300">
          <Lightbulb class="w-4 h-4" />
          Tips Pengisian Data
        </h3>
        <ul class="text-xs space-y-2 text-emerald-100/85 leading-relaxed">
          <li>1. Geser pin peta tepat di atas bangunan kos agar jarak ke kampus/LRT akurat.</li>
          <li>2. Sertakan nomor WhatsApp aktif dan rentang harga bulanan yang jelas.</li>
          <li>3. Foto tampak depan atau kamar sangat membantu pencari kos mengambil keputusan.</li>
        </ul>
      </div>
    </aside>
  </div>
</template>
