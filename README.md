# PalembangKost — Sistem Informasi Pemetaan Kos-kosan Palembang & Sumatera Selatan

WebGIS interaktif dan direktori kos-kosan berbasis komunitas untuk Kota Palembang yang dirancang dinamis, berkelanjutan, dan skalabel hingga cakupan Sumatera Selatan.

---

## Fitur Utama

- **Peta Interaktif (*Map-First Split View*)**:
  - Pin harga berkode warna (**Putra**, **Putri**, **Campur**) dengan *MarkerCluster* dan sinkronisasi *hover* kartu-ke-marker.
  - Pencarian dinamis berbasis area peta (*Cari di area peta ini*), Geolocation (*Lokasi Saya*), serta mode peta penuh (*collapsible sidebar*).
  - **Popup Detail Instan** tanpa pindah halaman: galeri foto, tombol WhatsApp langsung, rute Google Maps, salin link, simpan favorit, ulasan penghuni, dan laporan data tidak akurat.
- **Filter Radius Kampus & Stasiun LRT Palembang + Rute Jalan Asli**:
  - Filter jarak ke kampus (*Unsri Bukit Besar*, *UIN Raden Fatah*, *Polsri*, *UMP*, *Bina Darma*, *UMDP*) dan stasiun *LRT Palembang* (*Ampera*, *Jakabaring*, *Polresta*, *Bumi Sriwijaya*, *Demang*).
  - Menggambar garis rute jalan sebenarnya via **OSRM** beserta estimasi jarak, waktu naik motor, dan jalan kaki.
- **Konteks Lokal Palembang**: Tag & filter **Bebas Banjir** dan **Akses Jalan** (*Masuk Mobil* / *Lorong Motor*).
- **Bandingkan Kos & Analitik WebGIS**:
  - Bandingkan hingga **3 kos** secara berdampingan.
  - **Statistik & Sebaran Harga Kos** per kecamatan lengkap dengan rata-rata, rentang harga, dan filter klik langsung ke peta.
- **Kustomisasi Tampilan & Command Palette**:
  - Pilihan gaya peta (**Jalan**, **Satelit**, **Gelap**), **Mode Gelap**, 4 tema warna aksen, dan **Command Palette (`Ctrl+K`)**.
- **Portal Kontribusi, Dashboard Pemilik & Admin**:
  - Ajukan kos baru lengkap dengan *Interactive Map Picker* (`Lokasi Saya`), upload multi-foto ke **Supabase Storage**, dan efek *confetti*.
  - Dashboard pengguna/pemilik (`/dashboard/kost`) untuk edit data dan update sisa kamar secara cepat.
  - Dashboard Admin (`/admin`) untuk moderasi pengajuan (`APPROVED` / `REJECTED`), pengelolaan laporan, dan **Export CSV**.

---

## Tech Stack

- **Framework**: Nuxt 4 (`^4.7.1`) + Vue 3
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + Lucide Icons
- **Peta & Routing**: Leaflet + `leaflet.markercluster` + OpenStreetMap / Esri Satellite + OSRM
- **Database & ORM**: Supabase PostgreSQL + Prisma v5 (`^5.22.0`)
- **Storage**: Supabase Storage (`kost-images` bucket)
- **Autentikasi**: `nuxt-auth-utils` (Session cookie terenkripsi)
- **Deployment**: Netlify (`nitro.preset: 'netlify'`)

---

## Pembagian Role Pengguna

1. **`ADMIN`**: Akses penuh `/admin` dan `/admin/tambah` untuk moderasi kos, kelola laporan, dan export CSV. *(Akun pertama yang mendaftar di `/register` otomatis menjadi `ADMIN`.)*
2. **`OWNER`**: Pemilik/pengelola kos untuk mendaftarkan dan memperbarui ketersediaan kamar di `/dashboard/kost` & `/dashboard/ajukan`.
3. **`USER`**: Pencari kos dan kontributor mahasiswa yang dapat menyimpan favorit, menulis ulasan, melapor, serta mengajukan data kos baru.

---

## Setup Lokal

### Prasyarat
- **Node.js v20.12+ atau v22 LTS** (dibutuhkan oleh Nuxt 4 CLI)
- Project **Supabase** (PostgreSQL + Storage)

### Langkah Instalasi

1. **Salin file environment**:
   ```bash
   cp .env.example .env
   ```
   Isi kredensial Supabase (`DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`) dan `NUXT_SESSION_PASSWORD` (minimal 32 karakter acak).
   - Di Supabase Dashboard → **Storage**, buat bucket publik bernama `kost-images`.
   - *(Opsional lokal)*: Pada `DATABASE_URL` lokal Anda bisa memakai `connection_limit=5` agar lebih lega saat development.

2. **Install dependensi** (`postinstall` otomatis menjalankan `prisma generate && nuxt prepare`):
   ```bash
   npm install
   ```

3. **Sinkronkan skema database & jalankan seeding CSV** (`DATAKOST_KELAS_PAGI - Data Kost.csv`):
   ```bash
   npx prisma db push
   npx prisma db seed
   ```

4. **Jalankan development server**:
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000/`.

---

## Deploy ke Netlify

Konfigurasi build sudah disiapkan di `netlify.toml` (`NODE_VERSION = "22"` dan `included_files = ["node_modules/.prisma/client/**"]`).

1. Hubungkan repository ke **Netlify**.
2. Pada **Site configuration → Environment variables**, tambahkan:
   - `DATABASE_URL` *(wajib gunakan Transaction Pooler port `6543` dengan `?pgbouncer=true&connection_limit=1`)*
   - `DIRECT_URL` *(port `5432`)*
   - `NUXT_SESSION_PASSWORD` *(minimal 32 karakter acak)*
   - `NUXT_APP_SECRET` *(minimal 32 karakter acak, wajib untuk Nuxt 4 / `nuxt-auth-utils` di production)*
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_KEY`
   - `SUPABASE_BUCKET` (`kost-images`)
3. Deploy — Netlify akan menjalankan `npx prisma generate && npm run build`.
