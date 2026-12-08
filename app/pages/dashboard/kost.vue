<script setup lang="ts">
import { PlusCircle, Trash2, Search } from 'lucide-vue-next'
import { formatPriceRange, tipeLabel } from '~/utils/format'

definePageMeta({
  layout: 'dashboard'
})

const { loggedIn } = useUserSession()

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

async function updateKamar(kost: any, delta: number) {
  const next = Math.max(0, Math.min(kost.totalKamar, kost.kamarTersedia + delta))
  await $fetch(`/api/kosts/item/${kost.id}`, {
    method: 'PATCH',
    body: { kamarTersedia: next }
  })
  await refresh()
}

async function deleteKost(id: string) {
  if (!confirm('Yakin ingin menghapus data kos ini?')) return
  await $fetch(`/api/kosts/item/${id}`, { method: 'DELETE' })
  await refresh()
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
        to="/ajukan"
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
          <div class="flex items-start justify-between gap-2">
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
            <button
              type="button"
              class="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
              title="Hapus"
              @click="deleteKost(k.id)"
            >
              <Trash2 class="w-4 h-4" />
            </button>
          </div>

          <p class="text-sm font-bold text-emerald-700">
            {{ formatPriceRange(k.hargaMin, k.hargaMax, k.hargaCatatan) }}
          </p>

          <div class="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
            <div class="flex items-center gap-2">
              <span class="text-slate-600">Kamar Tersedia:</span>
              <button type="button" class="w-6 h-6 rounded bg-slate-100 font-bold cursor-pointer" @click="updateKamar(k, -1)">-</button>
              <strong class="text-slate-900">{{ k.kamarTersedia }} / {{ k.totalKamar }}</strong>
              <button type="button" class="w-6 h-6 rounded bg-slate-100 font-bold cursor-pointer" @click="updateKamar(k, 1)">+</button>
            </div>

            <NuxtLink :to="`/kost/${k.slug}`" class="text-emerald-600 font-semibold hover:underline">
              Lihat →
            </NuxtLink>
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
  </div>
</template>
