<script setup lang="ts">
import { MapPin, PlusCircle, ShieldCheck, LogOut, User as UserIcon, Menu, X } from 'lucide-vue-next'

const { loggedIn, user, clear } = useUserSession()
const router = useRouter()
const mobileOpen = ref(false)

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  mobileOpen.value = false
  router.push('/')
}
</script>

<template>
  <header class="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
      <NuxtLink to="/" class="flex items-center gap-2 font-bold text-slate-900 tracking-tight">
        <span class="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-sm">
          <MapPin class="w-4 h-4" />
        </span>
        <span class="text-base sm:text-lg">Palembang<span class="text-emerald-600">Kost</span></span>
      </NuxtLink>

      <!-- Desktop nav -->
      <nav class="hidden md:flex items-center gap-2 text-sm font-medium">
        <NuxtLink
          to="/"
          class="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          active-class="bg-emerald-50 text-emerald-700 font-semibold"
        >
          Peta Kos
        </NuxtLink>
        <NuxtLink
          to="/ajukan"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          active-class="bg-emerald-50 text-emerald-700 font-semibold"
        >
          <PlusCircle class="w-4 h-4" />
          Ajukan Kos
        </NuxtLink>
        <NuxtLink
          v-if="loggedIn"
          to="/dashboard/kost"
          class="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          active-class="bg-emerald-50 text-emerald-700 font-semibold"
        >
          Kos Saya
        </NuxtLink>
        <NuxtLink
          v-if="user?.role === 'ADMIN'"
          to="/admin"
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-amber-700 bg-amber-50 hover:bg-amber-100 transition"
        >
          <ShieldCheck class="w-4 h-4" />
          Admin
        </NuxtLink>
      </nav>

      <!-- Auth actions -->
      <div class="hidden md:flex items-center gap-2">
        <template v-if="loggedIn && user">
          <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
            <UserIcon class="w-3.5 h-3.5 text-slate-500" />
            <span>{{ user.name }}</span>
            <span class="px-1.5 py-0.5 rounded bg-white text-[10px] font-bold text-emerald-700 uppercase">
              {{ user.role }}
            </span>
          </div>
          <button
            type="button"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
            @click="handleLogout"
          >
            <LogOut class="w-3.5 h-3.5" />
            Keluar
          </button>
        </template>
        <template v-else>
          <NuxtLink
            to="/login"
            class="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition"
          >
            Masuk
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm"
          >
            Daftar
          </NuxtLink>
        </template>
      </div>

      <!-- Mobile menu button -->
      <button
        type="button"
        aria-label="Toggle menu navigasi"
        class="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" class="w-5 h-5" />
        <Menu v-else class="w-5 h-5" />
      </button>
    </div>

    <!-- Mobile drawer -->
    <div v-if="mobileOpen" class="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 text-sm">
      <NuxtLink to="/" class="block py-2 font-medium text-slate-700" @click="mobileOpen = false">Peta Kos</NuxtLink>
      <NuxtLink to="/ajukan" class="block py-2 font-medium text-slate-700" @click="mobileOpen = false">Ajukan Kos</NuxtLink>
      <NuxtLink v-if="loggedIn" to="/dashboard/kost" class="block py-2 font-medium text-slate-700" @click="mobileOpen = false">
        Kos Saya
      </NuxtLink>
      <NuxtLink v-if="user?.role === 'ADMIN'" to="/admin" class="block py-2 font-semibold text-amber-700" @click="mobileOpen = false">
        Dashboard Admin
      </NuxtLink>
      <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
        <template v-if="loggedIn && user">
          <span class="text-xs text-slate-600">{{ user.name }} ({{ user.role }})</span>
          <button type="button" class="text-xs font-semibold text-red-600" @click="handleLogout">Keluar</button>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="font-medium text-slate-700" @click="mobileOpen = false">Masuk</NuxtLink>
          <NuxtLink to="/register" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold" @click="mobileOpen = false">
            Daftar
          </NuxtLink>
        </template>
      </div>
    </div>
  </header>
</template>
