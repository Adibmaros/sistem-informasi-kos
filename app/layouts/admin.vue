<script setup lang="ts">
import { Building2, Flag, Map, LogOut, Menu, X, PlusCircle, ShieldCheck } from 'lucide-vue-next'

const { user, clear } = useUserSession()
const router = useRouter()
const route = useRoute()
const sidebarOpen = ref(false)

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  router.push('/')
}
</script>

<template>
  <div class="fixed inset-0 overflow-hidden flex bg-slate-50 text-slate-900">
    <!-- Mobile backdrop -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Admin Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 h-full shrink-0 bg-slate-900 text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="h-14 px-4 border-b border-slate-800 flex items-center justify-between">
        <NuxtLink to="/admin" class="flex items-center gap-2 font-bold text-white">
          <span class="w-7 h-7 rounded-lg bg-emerald-500 text-slate-950 flex items-center justify-center">
            <ShieldCheck class="w-4 h-4" />
          </span>
          <span>Admin <span class="text-emerald-400">Panel</span></span>
        </NuxtLink>
        <button type="button" aria-label="Tutup menu" class="lg:hidden p-1 text-slate-400" @click="sidebarOpen = false">
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="px-3 py-4 flex-1 space-y-1 text-sm">
        <p class="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Moderasi & Data</p>

        <NuxtLink
          to="/admin"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition"
          :class="route.path === '/admin' && (!route.query.tab || route.query.tab === 'kosts') ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'"
          @click="sidebarOpen = false"
        >
          <Building2 class="w-4 h-4" />
          Manajemen Kos
        </NuxtLink>

        <NuxtLink
          to="/admin?tab=reports"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition"
          :class="route.path === '/admin' && route.query.tab === 'reports' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'"
          @click="sidebarOpen = false"
        >
          <Flag class="w-4 h-4" />
          Laporan Pengguna
        </NuxtLink>

        <NuxtLink
          to="/admin/tambah"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition"
          :class="route.path === '/admin/tambah' ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'"
          @click="sidebarOpen = false"
        >
          <PlusCircle class="w-4 h-4" />
          Tambah Kos Baru
        </NuxtLink>

        <div class="pt-4 mt-4 border-t border-slate-800">
          <NuxtLink
            to="/"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-slate-300 hover:bg-slate-800 transition"
          >
            <Map class="w-4 h-4" />
            Lihat Peta Publik
          </NuxtLink>
        </div>
      </div>

      <div v-if="user" class="p-3 border-t border-slate-800 bg-slate-950/50">
        <div class="px-2 py-1">
          <p class="text-xs font-semibold text-white truncate">{{ user.name }}</p>
          <p class="text-[10px] font-bold text-emerald-400 uppercase">{{ user.role }}</p>
        </div>
        <button
          type="button"
          class="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/60 transition cursor-pointer"
          @click="handleLogout"
        >
          <LogOut class="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
      <header class="h-14 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between lg:hidden sticky top-0 z-30">
        <button type="button" aria-label="Buka menu" class="p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100" @click="sidebarOpen = true">
          <Menu class="w-5 h-5" />
        </button>
        <span class="font-bold text-sm text-slate-900">Admin PalembangKost</span>
        <NuxtLink to="/" class="text-xs font-semibold text-emerald-600">Peta</NuxtLink>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
