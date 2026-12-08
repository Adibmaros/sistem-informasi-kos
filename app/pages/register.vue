<script setup lang="ts">
const { fetch: refreshSession } = useUserSession()
const router = useRouter()

const name = ref('')
const email = ref('')
const password = ref('')
const role = ref<'USER' | 'OWNER'>('USER')
const nim = ref('')
const phone = ref('')
const error = ref('')
const loading = ref(false)

async function handleRegister() {
  error.value = ''
  loading.value = true
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        name: name.value,
        email: email.value,
        password: password.value,
        role: role.value,
        nim: nim.value || null,
        phone: phone.value || null
      }
    })
    await refreshSession()
    router.push('/')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'Gagal mendaftar'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex-1 flex items-center justify-center px-4 py-10">
    <div class="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <h1 class="text-xl font-bold text-slate-900">Buat Akun Baru</h1>
        <p class="text-xs text-slate-500 mt-1">Akun pertama yang terdaftar otomatis menjadi Admin.</p>
      </div>

      <form class="space-y-3.5" @submit.prevent="handleRegister">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input v-model="name" type="text" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Email</label>
          <input v-model="email" type="email" required class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Password (min. 6 karakter)</label>
          <input v-model="password" type="password" required minlength="6" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Peran</label>
          <select v-model="role" class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white">
            <option value="USER">Pencari Kos / Mahasiswa Kontributor</option>
            <option value="OWNER">Pemilik / Pengelola Kos</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">NIM (Opsional)</label>
            <input v-model="nim" type="text" placeholder="2304..." class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
            <input v-model="phone" type="text" placeholder="0812..." class="w-full px-3 py-2 text-sm rounded-lg border border-slate-300" />
          </div>
        </div>

        <p v-if="error" class="text-xs text-red-600 font-medium">{{ error }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition cursor-pointer"
        >
          {{ loading ? 'Mendaftar...' : 'Daftar' }}
        </button>
      </form>

      <p class="text-xs text-center text-slate-500">
        Sudah punya akun?
        <NuxtLink to="/login" class="text-emerald-600 font-semibold hover:underline">Masuk</NuxtLink>
      </p>
    </div>
  </div>
</template>
