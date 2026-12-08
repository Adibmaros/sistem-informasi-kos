<script setup lang="ts">
definePageMeta({
  layout: 'admin'
})

const { user } = useUserSession()
</script>

<template>
  <div class="space-y-6">
    <div v-if="user?.role !== 'ADMIN'" class="bg-white rounded-2xl border border-slate-200 p-8 text-center">
      <h1 class="text-lg font-bold text-slate-900">Akses Ditolak</h1>
      <p class="text-sm text-slate-500 mt-1">Halaman ini khusus untuk Admin / Moderator.</p>
    </div>

    <template v-else>
      <div>
        <h1 class="text-xl font-bold text-slate-900">Tambah Data Kos Baru</h1>
        <p class="text-xs text-slate-500">Data kos yang ditambahkan oleh Admin langsung berstatus Approved dan tayang di peta.</p>
      </div>

      <KostSubmitForm
        success-redirect-path="/admin"
        success-redirect-label="Ke Manajemen Kos"
      />
    </template>
  </div>
</template>
