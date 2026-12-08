<script setup lang="ts">
import { MapPin, ArrowLeft, ShieldCheck, Map, Sparkles } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-dvh grid grid-cols-1 lg:grid-cols-2 bg-white text-slate-900">
    <!-- Left Visual Column (Desktop / Laptop) -->
    <aside class="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-emerald-700 via-emerald-800 to-slate-900 text-white relative overflow-hidden">
      <NuxtLink to="/" class="inline-flex items-center gap-2.5 font-bold text-lg tracking-tight w-fit">
        <span class="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
          <MapPin class="w-5 h-5 text-emerald-300" />
        </span>
        <span>Palembang<span class="text-emerald-300">Kost</span></span>
      </NuxtLink>

      <div class="my-auto py-8 space-y-6 max-w-lg">
        <img
          src="/images/auth-palembang.svg"
          alt="Ilustrasi Peta Kos Palembang"
          class="w-full max-w-md rounded-2xl shadow-2xl border border-white/10"
        />

        <div class="space-y-2">
          <h2 class="text-2xl xl:text-3xl font-bold leading-tight">
            Temukan &amp; Petakan Kos di Palembang
          </h2>
          <p class="text-sm text-emerald-100/85 leading-relaxed">
            Platform pemetaan kos interaktif berbasis komunitas untuk mahasiswa dan pencari hunian di Kota Palembang dan Sumatera Selatan.
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3 text-xs font-medium text-emerald-100">
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15">
          <Map class="w-3.5 h-3.5 text-emerald-300" /> Peta Interaktif
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15">
          <ShieldCheck class="w-3.5 h-3.5 text-emerald-300" /> Data Terverifikasi
        </span>
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/15">
          <Sparkles class="w-3.5 h-3.5 text-emerald-300" /> Gratis &amp; Terbuka
        </span>
      </div>
    </aside>

    <!-- Right Form Column -->
    <main class="flex flex-col justify-center items-center p-6 sm:p-10 bg-slate-50/70">
      <div class="w-full max-w-md mb-5 flex items-center justify-between">
        <NuxtLink to="/" class="lg:hidden inline-flex items-center gap-2 font-bold text-slate-900">
          <span class="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <MapPin class="w-4 h-4" />
          </span>
          <span>Palembang<span class="text-emerald-600">Kost</span></span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-700 transition"
        >
          <ArrowLeft class="w-3.5 h-3.5" />
          Kembali ke Peta
        </NuxtLink>
      </div>

      <div class="w-full max-w-md">
        <slot />
      </div>
    </main>
  </div>
</template>
