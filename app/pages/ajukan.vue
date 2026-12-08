<script setup lang="ts">
import { Sparkles, ArrowRight, LogIn } from 'lucide-vue-next'

definePageMeta({
  layout: 'default'
})

const { loggedIn, user } = useUserSession()

watchEffect(() => {
  if (loggedIn.value) {
    const target = user.value?.role === 'ADMIN' ? '/admin/tambah' : '/dashboard/ajukan'
    navigateTo(target, { replace: true })
  }
})
</script>

<template>
  <div class="flex-1 bg-slate-50 pb-14">
    <!-- Hero Header -->
    <section class="bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 text-white pt-8 pb-16 px-4">
      <div class="max-w-6xl mx-auto space-y-4">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-emerald-200">
          <Sparkles class="w-3.5 h-3.5" />
          Kontribusi Komunitas PalembangKost
        </span>

        <div class="max-w-2xl space-y-2">
          <h1 class="text-2xl sm:text-3xl font-bold tracking-tight">
            Ajukan &amp; Petakan Data Kos Baru
          </h1>
          <p class="text-sm text-emerald-100/85 leading-relaxed">
            Bantu mahasiswa dan perantau menemukan hunian terbaik di Palembang &amp; Sumatera Selatan. Setiap data yang Anda kirim akan ditinjau sebelum tayang di peta utama.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 sm:gap-4 pt-1 text-xs font-medium text-emerald-100">
          <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
            <span class="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-[11px]">1</span>
            Detail &amp; Harga
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
            <span class="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-[11px]">2</span>
            Pin Lokasi Peta
          </span>
          <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15">
            <span class="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center text-[11px]">3</span>
            Moderasi &amp; Tayang
          </span>
        </div>
      </div>
    </section>

    <!-- Unauthenticated CTA Card -->
    <div class="max-w-6xl mx-auto px-4 -mt-8">
      <div class="max-w-xl mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-9 text-center space-y-4">
        <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <LogIn class="w-6 h-6" />
        </div>
        <div class="space-y-1.5">
          <h2 class="text-lg font-bold text-slate-900">Masuk untuk Mulai Mengajukan Kos</h2>
          <p class="text-sm text-slate-600">
            Agar setiap data kos memiliki kontributor yang jelas dan bisa Anda kelola sewaktu-waktu, silakan masuk terlebih dahulu.
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          <NuxtLink
            to="/login"
            class="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition shadow-sm"
          >
            Masuk Sekarang
            <ArrowRight class="w-4 h-4" />
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="inline-flex items-center px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold transition"
          >
            Daftar Akun Baru
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
