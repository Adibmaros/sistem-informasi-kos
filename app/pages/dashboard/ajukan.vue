<script setup lang="ts">
definePageMeta({
  layout: 'dashboard'
})

const { loggedIn } = useUserSession()
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Ajukan Data Kos Baru</h1>
      <p class="text-xs text-slate-500">Data yang Anda ajukan akan ditinjau Admin sebelum tayang di peta utama.</p>
    </div>

    <div v-if="!loggedIn" class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
      <p class="text-sm text-slate-600">Silakan masuk terlebih dahulu untuk mengajukan data kos baru.</p>
      <NuxtLink to="/login" class="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold">
        Masuk Sekarang
      </NuxtLink>
    </div>

    <KostSubmitForm
      v-else
      success-redirect-path="/dashboard/kost"
      success-redirect-label="Ke Kos Saya"
    />
  </div>
</template>
