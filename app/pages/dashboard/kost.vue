<script setup lang="ts">
import { PlusCircle, Trash2, Search, Pencil, Eye, X } from 'lucide-vue-next'
import { formatPriceRange, tipeLabel } from '~/utils/format'
import type { KostItem } from '~/components/KostCard.vue'

definePageMeta({
  layout: 'dashboard'
})

const { loggedIn } = useUserSession()
const { showToast } = useToast()

const q = ref('')
const debouncedQ = ref('')
const statusFilter = ref('')
const page = ref(1)
const limit = 8

let timer: ReturnType<typeof setTimeout> | null = null
watch(q, (val) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    debouncedQ.value = val.trim()
    page.value = 1
  }, 300)
})
watch(statusFilter, () => {
  page.value = 1
})

const queryParams = computed(() => ({
  mine: 'true',
  page: page.value,
  limit,
  ...(debouncedQ.value ? { q: debouncedQ.value } : {}),
  ...(statusFilter.value ? { status: statusFilter.value } : {})
}))

const { data, pending, refresh } = useLazyFetch<any>('/api/kosts', {
  query: queryParams,
  watch: [queryParams],
  immediate: loggedIn.value
})

const kosts = computed(() => data.value?.data || [])

// Preview Modal
const previewKost = ref<KostItem | null>(null)

// Delete Confirm Modal
const deleteTarget = ref<{ id: string; nama: string } | null>(null)
const deleting = ref(false)

// Edit Modal
const editingId = ref<string | null>(null)
const savingEdit = ref(false)
const editForm = reactive({
  nama: '',
  alamat: '',
  hargaMin: 0,
  hargaMax: 0,
  totalKamar: 1,
  kamarTersedia: 0,
  kontakWa: '',
  bebasBanjir: true,
  aksesJalan: 'MOTOR' as 'MOBIL' | 'MOTOR',
  deskripsi: ''
})

function openEditModal(k: any) {
  editingId.value = k.id
  editForm.nama = k.nama || ''
  editForm.alamat = k.alamat || ''
  editForm.hargaMin = k.hargaMin || 0
  editForm.hargaMax = k.hargaMax || 0
  editForm.totalKamar = k.totalKamar || 1
  editForm.kamarTersedia = k.kamarTersedia || 0
  editForm.kontakWa = k.kontakWa || ''
  editForm.bebasBanjir = k.bebasBanjir !== false
  editForm.aksesJalan = k.aksesJalan === 'MOBIL' ? 'MOBIL' : 'MOTOR'
  editForm.deskripsi = k.deskripsi || ''
}

async function saveEdit() {
  if (!editingId.value) return
  savingEdit.value = true
  try {
    await $fetch(`/api/kosts/item/${editingId.value}`, {
      method: 'PATCH',
      body: {
        nama: editForm.nama,
        alamat: editForm.alamat,
        hargaMin: editForm.hargaMin || null,
        hargaMax: editForm.hargaMax || null,
        totalKamar: editForm.totalKamar,
        kamarTersedia: Math.min(editForm.kamarTersedia, editForm.totalKamar),
        kontakWa: editForm.kontakWa || null,
        bebasBanjir: editForm.bebasBanjir,
        aksesJalan: editForm.aksesJalan,
        deskripsi: editForm.deskripsi || null
      }
    })
    editingId.value = null
    await refresh()
    showToast('Perubahan data kos berhasil disimpan')
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'Gagal menyimpan perubahan', 'error')
  } finally {
    savingEdit.value = false
  }
}

async function updateKamar(kost: any, delta: number) {
  const next = Math.max(0, Math.min(kost.totalKamar, kost.kamarTersedia + delta))
  try {
    await $fetch(`/api/kosts/item/${kost.id}`, {
      method: 'PATCH',
      body: { kamarTersedia: next }
    })
    await refresh()
    showToast(`Kamar tersedia diperbarui: ${next}/${kost.totalKamar}`, 'info')
  } catch {
    showToast('Gagal memperbarui jumlah kamar', 'error')
  }
}

function handleCardAction(k: any, action: string) {
  if (action === 'preview') previewKost.value = k
  else if (action === 'edit') openEditModal(k)
  else if (action === 'delete') deleteTarget.value = { id: k.id, nama: k.nama }
}

async function confirmDeleteKost() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await $fetch(`/api/kosts/item/${deleteTarget.value.id}`, { method: 'DELETE' })
    deleteTarget.value = null
    await refresh()
    showToast('Data kos berhasil dihapus')
  } catch (err: any) {
    showToast(err?.data?.statusMessage || 'Gagal menghapus data kos', 'error')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Kos Saya</h1>
        <p class="text-xs text-slate-500">Kelola data kos yang Anda ajukan atau miliki.</p>
      </div>
      <NuxtLink
        to="/dashboard/ajukan"
        class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
      >
        <PlusCircle class="w-4 h-4" />
        Tambah Kos
      </NuxtLink>
    </div>

    <div v-if="!loggedIn" class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
      <p class="text-sm text-slate-600">Silakan login untuk melihat daftar kos Anda.</p>
      <NuxtLink to="/login" class="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
        Masuk Sekarang
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Search & Filter Bar -->
      <div class="flex flex-wrap items-center gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
        <div class="relative flex-1 min-w-[200px]">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="q"
            type="text"
            placeholder="Cari nama kos atau alamat..."
            class="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
        <select v-model="statusFilter" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white">
          <option value="">Semua Status</option>
          <option value="APPROVED">Approved</option>
          <option value="PENDING">Pending</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <!-- Skeleton Loading -->
      <div v-if="pending" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="i in 4" :key="i" class="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse space-y-3">
          <div class="h-4 w-20 bg-slate-200 rounded" />
          <div class="h-5 w-48 bg-slate-200 rounded" />
          <div class="h-3 w-32 bg-slate-200 rounded" />
          <div class="h-4 w-28 bg-slate-200 rounded" />
        </div>
      </div>

      <div v-else-if="kosts.length === 0" class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
        <p class="text-sm font-semibold text-slate-800">Belum ada data kos yang cocok</p>
        <p class="text-xs text-slate-500">Klik tombol "Tambah Kos" untuk mulai berkontribusi.</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="k in kosts" :key="k.id" class="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
          <div>
            <span
              class="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1"
              :class="
                k.status === 'APPROVED'
                  ? 'bg-emerald-50 text-emerald-700'
                  : k.status === 'REJECTED'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-700'
              "
            >
              {{ k.status }}
            </span>
            <h2 class="font-bold text-slate-900">{{ k.nama }}</h2>
            <p class="text-xs text-slate-500">{{ tipeLabel(k.tipe) }} • {{ k.kabupatenKota }}</p>
          </div>

          <p class="text-sm font-bold text-emerald-700">
            {{ formatPriceRange(k.hargaMin, k.hargaMax, k.hargaCatatan) }}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
            <div class="inline-flex items-center gap-1.5">
              <span class="text-slate-600">Kamar:</span>
              <button type="button" aria-label="Kurangi kamar" class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer" @click="updateKamar(k, -1)">-</button>
              <strong class="text-slate-900">{{ k.kamarTersedia }} / {{ k.totalKamar }}</strong>
              <button type="button" aria-label="Tambah kamar" class="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer" @click="updateKamar(k, 1)">+</button>
            </div>

            <ActionDropdown
              label="Aksi"
              :items="[
                { label: 'Lihat Detail', action: 'preview' },
                { label: 'Edit Kos', action: 'edit' },
                { label: 'Hapus Kos', action: 'delete', tone: 'danger' }
              ]"
              @select="(act) => handleCardAction(k, act)"
            />
          </div>
        </div>
      </div>

      <AppPagination
        v-if="data?.pagination"
        v-model:page="page"
        :total-pages="data.pagination.totalPages"
        :total="data.pagination.total"
        :limit="limit"
      />
    </template>

    <!-- Preview Detail Modal -->
    <KostDetailModal :kost="previewKost" @close="previewKost = null" />

    <!-- Delete Confirm Modal -->
    <ConfirmModal
      :open="Boolean(deleteTarget)"
      title="Hapus Data Kos?"
      :message="`Anda yakin ingin menghapus '${deleteTarget?.nama}'?`"
      confirm-text="Ya, Hapus"
      :loading="deleting"
      @cancel="deleteTarget = null"
      @confirm="confirmDeleteKost"
    />

    <!-- Edit Kost Modal -->
    <Teleport to="body">
      <div
        v-if="editingId"
        class="fixed inset-0 z-[1050] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        @click.self="editingId = null"
      >
        <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-lg max-h-[90dvh] flex flex-col overflow-hidden">
          <div class="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900">Edit Data Kos</h3>
            <button type="button" aria-label="Tutup edit" class="p-1 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer" @click="editingId = null">
              <X class="w-4 h-4" />
            </button>
          </div>
          <form class="p-5 overflow-y-auto space-y-3 text-xs" @submit.prevent="saveEdit">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Nama Kos</label>
              <input v-model="editForm.nama" type="text" required class="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Alamat</label>
              <textarea v-model="editForm.alamat" rows="2" required class="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Harga Min (Rp)</label>
                <input v-model.number="editForm.hargaMin" type="number" step="50000" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Harga Max (Rp)</label>
                <input v-model.number="editForm.hargaMax" type="number" step="50000" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Total Kamar</label>
                <input v-model.number="editForm.totalKamar" type="number" min="1" required class="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Kamar Tersedia</label>
                <input v-model.number="editForm.kamarTersedia" type="number" min="0" required class="w-full px-3 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">No. WhatsApp</label>
              <input v-model="editForm.kontakWa" type="text" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div class="grid grid-cols-2 gap-3 items-center">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Akses Jalan</label>
                <select v-model="editForm.aksesJalan" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                  <option value="MOTOR">Lorong Motor</option>
                  <option value="MOBIL">Akses Mobil</option>
                </select>
              </div>
              <label class="inline-flex items-center gap-2 font-medium text-slate-700 pt-4 cursor-pointer">
                <input v-model="editForm.bebasBanjir" type="checkbox" class="rounded text-emerald-600" />
                Bebas Banjir
              </label>
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Deskripsi</label>
              <textarea v-model="editForm.deskripsi" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" class="h-8 px-3.5 rounded-lg border border-slate-200 font-semibold text-slate-700 cursor-pointer" @click="editingId = null">
                Batal
              </button>
              <button type="submit" :disabled="savingEdit" class="h-8 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">
                {{ savingEdit ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>
  </div>
</template>
