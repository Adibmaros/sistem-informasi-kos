<script setup lang="ts">
import { UploadCloud, MapPin, CheckCircle } from 'lucide-vue-next'

definePageMeta({
  layout: 'dashboard'
})

const { loggedIn } = useUserSession()
const { data: regionsData } = await useFetch('/api/regions')

const form = reactive({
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
  facilityIds: [] as string[],
  imageUrls: [] as string[]
})

const uploading = ref(false)
const submitting = ref(false)
const error = ref('')
const successMsg = ref('')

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
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Gagal mengunggah gambar'
  } finally {
    uploading.value = false
    input.value = ''
  }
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
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Gagal mengirim data kos'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto w-full px-4 py-8">
    <div v-if="!loggedIn" class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
      <h1 class="text-lg font-bold text-slate-900">Login Diperlukan</h1>
      <p class="text-sm text-slate-600">Silakan masuk terlebih dahulu untuk mengajukan atau menambahkan data kos baru.</p>
      <NuxtLink to="/login" class="inline-block px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
        Masuk Sekarang
      </NuxtLink>
    </div>

    <div v-else class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Ajukan / Tambah Data Kos</h1>
        <p class="text-xs text-slate-500 mt-1">
          Klik atau geser pin di peta untuk menentukan titik koordinat kos secara akurat.
        </p>
      </div>

      <div v-if="successMsg" class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
        <CheckCircle class="w-5 h-5 shrink-0" />
        <div>
          <p class="font-semibold">{{ successMsg }}</p>
          <NuxtLink to="/dashboard/kost" class="text-xs underline font-semibold">Lihat di Kos Saya →</NuxtLink>
        </div>
      </div>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Kos *</label>
            <input v-model="form.nama" type="text" required placeholder="Contoh: Kost Agung Jakabaring" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Tipe Kos *</label>
            <select v-model="form.tipe" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
              <option value="PUTRA">Khusus Putra</option>
              <option value="PUTRI">Khusus Putri</option>
              <option value="CAMPUR">Campur</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Alamat Lengkap *</label>
          <textarea v-model="form.alamat" rows="2" required placeholder="Jl. Panca Usaha No. 5, 5 Ulu..." class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Provinsi</label>
            <input v-model="form.provinsi" type="text" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kabupaten / Kota</label>
            <input v-model="form.kabupatenKota" type="text" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kecamatan</label>
            <input v-model="form.kecamatan" type="text" placeholder="Contoh: Ilir Barat I" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
        </div>

        <!-- Map Picker -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
            <MapPin class="w-3.5 h-3.5 text-emerald-600" />
            Pin Lokasi di Peta (Klik atau geser marker hijau)
          </label>
          <ClientOnly>
            <LazyMapPicker v-model:latitude="form.latitude" v-model:longitude="form.longitude" />
          </ClientOnly>
          <div class="grid grid-cols-2 gap-3 mt-2">
            <input v-model.number="form.latitude" type="number" step="0.000001" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50" />
            <input v-model.number="form.longitude" type="number" step="0.000001" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-slate-50" />
          </div>
        </div>

        <!-- Kapasitas & Harga -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Total Kamar</label>
            <input v-model.number="form.totalKamar" type="number" min="1" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Kamar Tersedia</label>
            <input v-model.number="form.kamarTersedia" type="number" min="0" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Harga Min (Rp)</label>
            <input v-model.number="form.hargaMin" type="number" step="50000" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Harga Max (Rp)</label>
            <input v-model.number="form.hargaMax" type="number" step="50000" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Nomor WhatsApp Pemilik</label>
            <input v-model="form.kontakWa" type="text" placeholder="081234567890" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Periode Harga</label>
            <select v-model="form.periodeHarga" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
              <option value="BULANAN">Per Bulan</option>
              <option value="TAHUNAN">Per Tahun</option>
            </select>
          </div>
        </div>

        <!-- Facilities -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-2">Fasilitas Tersedia</label>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="fac in regionsData?.facilities || []"
              :key="fac.id"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition"
              :class="form.facilityIds.includes(fac.id) ? 'bg-emerald-50 border-emerald-400 text-emerald-800 font-semibold' : 'border-slate-200 text-slate-600'"
            >
              <input v-model="form.facilityIds" type="checkbox" :value="fac.id" class="hidden" />
              {{ fac.name }}
            </label>
          </div>
        </div>

        <!-- Upload Foto -->
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1.5">Foto Kos (Opsional, maks 5MB/foto)</label>
          <label class="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 rounded-xl hover:border-emerald-500 cursor-pointer transition bg-slate-50">
            <UploadCloud class="w-6 h-6 text-slate-400 mb-1" />
            <span class="text-xs font-medium text-slate-600">
              {{ uploading ? 'Mengunggah ke Supabase Storage...' : 'Klik untuk pilih foto (JPG/PNG/WEBP)' }}
            </span>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" class="hidden" @change="handleFileUpload" />
          </label>
          <div v-if="form.imageUrls.length > 0" class="mt-3 flex flex-wrap gap-2">
            <img v-for="url in form.imageUrls" :key="url" :src="url" class="w-20 h-20 object-cover rounded-lg border border-slate-200" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Tambahan</label>
          <textarea v-model="form.deskripsi" rows="3" placeholder="Informasi peraturan kos, jarak ke kampus, dll..." class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
        </div>

        <p v-if="error" class="text-xs text-red-600 font-medium">{{ error }}</p>

        <button
          type="submit"
          :disabled="submitting || uploading"
          class="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          {{ submitting ? 'Menyimpan...' : 'Kirim Data Kos' }}
        </button>
      </form>
    </div>
  </div>
</template>
