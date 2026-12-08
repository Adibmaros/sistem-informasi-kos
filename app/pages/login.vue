<script setup lang="ts">
const { fetch: refreshSession } = useUserSession()
const router = useRouter()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value }
    })
    await refreshSession()
    router.push('/')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Gagal masuk, periksa kembali email dan password Anda'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex-1 flex items-center justify-center px-4 py-12">
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Masuk ke PalembangKost</h1>
        <p class="text-xs text-slate-500 mt-1">Kelola data kos, simpan favorit, atau ajukan kos baru.</p>
      </div>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            required
            placeholder="nama@email.com"
            class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            required
            placeholder="••••••••"
            class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        </div>

        <p v-if="error" class="text-xs text-red-600 font-medium">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          {{ loading ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>

      <p class="text-xs text-center text-slate-500">
        Belum punya akun?
        <NuxtLink to="/register" class="text-emerald-600 font-semibold hover:underline">Daftar sekarang</NuxtLink>
      </p>
    </div>
  </div>
</template>
