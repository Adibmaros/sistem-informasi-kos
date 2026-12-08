<script setup lang="ts">
import { Building2, PlusCircle, Map, LogOut, Menu, X, ShieldCheck, User as UserIcon } from 'lucide-vue-next'

const { user, clear } = useUserSession()
const router = useRouter()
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

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 h-full shrink-0 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center gap-2 font-bold text-slate-900">
          <span class="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">PK</span>
          <span>Palembang<span class="text-emerald-600">Kost</span></span>
        </NuxtLink>
        <button type="button" aria-label="Tutup menu" class="lg:hidden p-1 text-slate-500" @click="sidebarOpen = false">
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="px-3 py-4 flex-1 space-y-1 text-sm">
        <p class="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">Dashboard Saya</p>

        <NuxtLink
          to="/dashboard/kost"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          active-class="bg-emerald-50 text-emerald-700 font-semibold"
          @click="sidebarOpen = false"
        >
          <Building2 class="w-4 h-4" />
          Kos Saya
        </NuxtLink>

        <NuxtLink
          to="/dashboard/ajukan"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
          active-class="bg-emerald-50 text-emerald-700 font-semibold"
          @click="sidebarOpen = false"
        >
          <PlusCircle class="w-4 h-4" />
          Ajukan Kos Baru
        </NuxtLink>

        <NuxtLink
          v-if="user?.role === 'ADMIN'"
          to="/admin"
          class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-amber-700 hover:bg-amber-50 transition"
          @click="sidebarOpen = false"
        >
          <ShieldCheck class="w-4 h-4" />
          Panel Admin
        </NuxtLink>

        <div class="pt-4 mt-4 border-t border-slate-100">
          <NuxtLink
            to="/"
            class="flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium text-slate-600 hover:bg-slate-100 transition"
          >
            <Map class="w-4 h-4" />
            Kembali ke Peta
          </NuxtLink>
        </div>
      </div>

      <div v-if="user" class="p-3 border-t border-slate-200 bg-slate-50/70">
        <div class="flex items-center gap-2.5 px-2 py-1.5">
          <div class="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <UserIcon class="w-4 h-4" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-slate-900 truncate">{{ user.name }}</p>
            <p class="text-[10px] font-bold text-emerald-700 uppercase">{{ user.role }}</p>
          </div>
        </div>
        <button
          type="button"
          class="mt-2 w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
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
        <span class="font-bold text-sm text-slate-900">Dashboard Pengguna</span>
        <NuxtLink to="/" class="text-xs font-semibold text-emerald-600">Peta</NuxtLink>
      </header>

      <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <slot />
      </main>
    </div>
  </div>
</template>
