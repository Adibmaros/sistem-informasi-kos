<script setup lang="ts">
import { Check, X, Download, Trash2, Search } from 'lucide-vue-next'
import { formatPriceRange, tipeLabel } from '~/utils/format'

definePageMeta({
  layout: 'admin'
})

const { user } = useUserSession()
const route = useRoute()
const router = useRouter()

const activeTab = computed<'kosts' | 'reports'>({
  get: () => (route.query.tab === 'reports' ? 'reports' : 'kosts'),
  set: (val) => {
    router.replace({ query: val === 'reports' ? { tab: 'reports' } : {} })
  }
})

// Kosts search, filters & pagination
const searchKost = ref('')
const debouncedSearchKost = ref('')
const statusFilter = ref('')
const tipeFilter = ref('')
const kostPage = ref(1)
const kostLimit = 12

let kostTimer: ReturnType<typeof setTimeout> | null = null
watch(searchKost, (val) => {
  if (kostTimer) clearTimeout(kostTimer)
  kostTimer = setTimeout(() => {
    debouncedSearchKost.value = val.trim()
    kostPage.value = 1
  }, 300)
})
watch([statusFilter, tipeFilter], () => {
  kostPage.value = 1
})

const kostQuery = computed(() => ({
  page: kostPage.value,
  limit: kostLimit,
  ...(debouncedSearchKost.value ? { q: debouncedSearchKost.value } : {}),
  ...(statusFilter.value ? { status: statusFilter.value } : {}),
  ...(tipeFilter.value ? { tipe: tipeFilter.value } : {})
}))

const {
  data: kostsData,
  pending: kostsPending,
  refresh: refreshKosts
} = useLazyFetch<any>('/api/admin/kosts', {
  query: kostQuery,
  watch: [kostQuery]
})

// Reports search, filters & pagination
const searchReport = ref('')
const debouncedSearchReport = ref('')
const reportStatusFilter = ref('')
const reportPage = ref(1)
const reportLimit = 10

let reportTimer: ReturnType<typeof setTimeout> | null = null
watch(searchReport, (val) => {
  if (reportTimer) clearTimeout(reportTimer)
  reportTimer = setTimeout(() => {
    debouncedSearchReport.value = val.trim()
    reportPage.value = 1
  }, 300)
})
watch(reportStatusFilter, () => {
  reportPage.value = 1
})

const reportQuery = computed(() => ({
  page: reportPage.value,
  limit: reportLimit,
  ...(debouncedSearchReport.value ? { q: debouncedSearchReport.value } : {}),
  ...(reportStatusFilter.value ? { status: reportStatusFilter.value } : {})
}))

const {
  data: reportsData,
  pending: reportsPending,
  refresh: refreshReports
} = useLazyFetch<any>('/api/admin/reports', {
  query: reportQuery,
  watch: [reportQuery]
})

async function moderateKost(id: string, status: 'APPROVED' | 'REJECTED') {
  await $fetch(`/api/admin/kosts/${id}`, {
    method: 'PATCH',
    body: { status }
  })
  await refreshKosts()
}

async function deleteKost(id: string) {
  if (!confirm('Hapus permanen data kos ini?')) return
  await $fetch(`/api/kosts/item/${id}`, { method: 'DELETE' })
  await refreshKosts()
}

async function updateReport(id: string, status: 'RESOLVED' | 'DISMISSED') {
  await $fetch(`/api/admin/reports/${id}`, {
    method: 'PATCH',
    body: { status }
  })
  await Promise.all([refreshReports(), refreshKosts()])
}

async function exportCsv() {
  const res = await $fetch<any>('/api/admin/kosts', { query: { page: 1, limit: 5000 } })
  const rows = res?.kosts || []
  const headers = ['nama', 'tipe', 'alamat', 'kabupatenKota', 'kecamatan', 'latitude', 'longitude', 'totalKamar', 'kamarTersedia', 'hargaMin', 'hargaMax', 'status', 'submittedByNim', 'submittedByName']
  const csvLines = [
    headers.join(','),
    ...rows.map((r: any) =>
      headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
    )
  ]
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `data-kost-palembang-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-6">
    <div v-if="user?.role !== 'ADMIN'" class="bg-white rounded-2xl border border-slate-200 p-8 text-center">
      <h1 class="text-lg font-bold text-slate-900">Akses Ditolak</h1>
      <p class="text-sm text-slate-500 mt-1">Halaman ini khusus untuk Admin / Moderator.</p>
    </div>

    <template v-else>
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold text-slate-900">
            {{ activeTab === 'reports' ? 'Laporan Pengguna' : 'Manajemen Data Kos' }}
          </h1>
          <p class="text-xs text-slate-500">Moderasi pengajuan kos, kelola laporan, dan export data.</p>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
          @click="exportCsv"
        >
          <Download class="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-white p-4 rounded-xl border border-slate-200">
          <p class="text-xs text-slate-500">Total Kos</p>
          <p class="text-2xl font-bold text-slate-900">{{ kostsData?.stats?.total ?? '-' }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-slate-200">
          <p class="text-xs text-slate-500">Tayang (Approved)</p>
          <p class="text-2xl font-bold text-emerald-700">{{ kostsData?.stats?.APPROVED ?? '-' }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-slate-200">
          <p class="text-xs text-slate-500">Menunggu Moderasi</p>
          <p class="text-2xl font-bold text-amber-600">{{ kostsData?.stats?.PENDING ?? '-' }}</p>
        </div>
        <div class="bg-white p-4 rounded-xl border border-slate-200">
          <p class="text-xs text-slate-500">Laporan Masuk</p>
          <p class="text-2xl font-bold text-red-600">{{ kostsData?.stats?.openReports ?? '-' }}</p>
        </div>
      </div>

      <!-- Kosts Tab -->
      <div v-if="activeTab === 'kosts'" class="space-y-3">
        <div class="flex flex-wrap items-center gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
          <div class="relative flex-1 min-w-[200px]">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchKost"
              type="text"
              placeholder="Cari nama kos, alamat, kecamatan, atau kontributor..."
              class="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <select v-model="statusFilter" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white">
            <option value="">Semua Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select v-model="tipeFilter" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white">
            <option value="">Semua Tipe</option>
            <option value="PUTRA">Putra</option>
            <option value="PUTRI">Putri</option>
            <option value="CAMPUR">Campur</option>
          </select>
        </div>

        <div class="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
              <tr>
                <th class="px-4 py-3">Nama Kos</th>
                <th class="px-4 py-3">Tipe</th>
                <th class="px-4 py-3">Wilayah</th>
                <th class="px-4 py-3">Harga</th>
                <th class="px-4 py-3">Kontributor</th>
                <th class="px-4 py-3">Status</th>
                <th class="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody v-if="kostsPending" class="divide-y divide-slate-100">
              <tr v-for="i in 6" :key="i" class="animate-pulse">
                <td class="px-4 py-3.5"><div class="h-3.5 w-36 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-3.5 w-14 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-3.5 w-28 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-3.5 w-24 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-3.5 w-24 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-4 w-16 bg-slate-200 rounded" /></td>
                <td class="px-4 py-3.5"><div class="h-5 w-20 bg-slate-200 rounded ml-auto" /></td>
              </tr>
            </tbody>
            <tbody v-else-if="(kostsData?.kosts || []).length === 0" class="divide-y divide-slate-100">
              <tr>
                <td colspan="7" class="px-4 py-10 text-center text-slate-500">
                  Tidak ada data kos yang sesuai dengan pencarian/filter.
                </td>
              </tr>
            </tbody>
            <tbody v-else class="divide-y divide-slate-100">
              <tr v-for="k in kostsData?.kosts || []" :key="k.id" class="hover:bg-slate-50/70">
                <td class="px-4 py-3 font-semibold text-slate-900">
                  <NuxtLink :to="`/kost/${k.slug}`" class="hover:text-emerald-700 hover:underline">{{ k.nama }}</NuxtLink>
                </td>
                <td class="px-4 py-3 text-slate-600">{{ tipeLabel(k.tipe) }}</td>
                <td class="px-4 py-3 text-slate-600">{{ k.kecamatan || '-' }}, {{ k.kabupatenKota }}</td>
                <td class="px-4 py-3 text-slate-700">{{ formatPriceRange(k.hargaMin, k.hargaMax, k.hargaCatatan) }}</td>
                <td class="px-4 py-3 text-slate-500">{{ k.submittedByName || k.user?.name || '-' }}</td>
                <td class="px-4 py-3">
                  <span
                    class="px-2 py-0.5 rounded font-bold uppercase text-[10px]"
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
                </td>
                <td class="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                  <button
                    v-if="k.status !== 'APPROVED'"
                    type="button"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                    @click="moderateKost(k.id, 'APPROVED')"
                  >
                    <Check class="w-3 h-3" /> Setujui
                  </button>
                  <button
                    v-if="k.status !== 'REJECTED'"
                    type="button"
                    class="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-100 text-amber-800 font-semibold cursor-pointer"
                    @click="moderateKost(k.id, 'REJECTED')"
                  >
                    <X class="w-3 h-3" /> Tolak
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center p-1 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                    @click="deleteKost(k.id)"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <AppPagination
          v-if="kostsData?.pagination"
          v-model:page="kostPage"
          :total-pages="kostsData.pagination.totalPages"
          :total="kostsData.pagination.total"
          :limit="kostLimit"
        />
      </div>

      <!-- Reports Tab -->
      <div v-else class="space-y-3">
        <div class="flex flex-wrap items-center gap-2.5 bg-white p-3 rounded-xl border border-slate-200">
          <div class="relative flex-1 min-w-[200px]">
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              v-model="searchReport"
              type="text"
              placeholder="Cari nama kos atau alasan laporan..."
              class="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <select v-model="reportStatusFilter" class="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white">
            <option value="">Semua Status</option>
            <option value="OPEN">Open</option>
            <option value="RESOLVED">Resolved</option>
            <option value="DISMISSED">Dismissed</option>
          </select>
        </div>

        <div v-if="reportsPending" class="space-y-3">
          <div v-for="i in 4" :key="i" class="bg-white rounded-xl border border-slate-200 p-4 animate-pulse space-y-2">
            <div class="h-4 w-48 bg-slate-200 rounded" />
            <div class="h-3 w-64 bg-slate-200 rounded" />
          </div>
        </div>

        <div v-else-if="(reportsData?.reports || []).length === 0" class="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
          Tidak ada laporan yang ditemukan.
        </div>

        <div v-else class="space-y-3">
          <div v-for="rep in reportsData?.reports || []" :key="rep.id" class="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <NuxtLink :to="`/kost/${rep.kost.slug}`" class="font-bold text-sm text-slate-900 hover:underline">
                {{ rep.kost.nama }}
              </NuxtLink>
              <p class="text-xs font-semibold text-red-600 mt-0.5">{{ rep.alasan }}</p>
              <p v-if="rep.detail" class="text-xs text-slate-600 mt-1">{{ rep.detail }}</p>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span class="px-2 py-0.5 rounded bg-slate-100 font-bold">{{ rep.status }}</span>
              <button
                v-if="rep.status === 'OPEN'"
                type="button"
                class="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                @click="updateReport(rep.id, 'RESOLVED')"
              >
                Selesai
              </button>
              <button
                v-if="rep.status === 'OPEN'"
                type="button"
                class="px-2.5 py-1 rounded bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                @click="updateReport(rep.id, 'DISMISSED')"
              >
                Abaikan
              </button>
            </div>
          </div>
        </div>

        <AppPagination
          v-if="reportsData?.pagination"
          v-model:page="reportPage"
          :total-pages="reportsData.pagination.totalPages"
          :total="reportsData.pagination.total"
          :limit="reportLimit"
        />
      </div>
    </template>
  </div>
</template>
