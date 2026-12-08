import fs from 'node:fs'
import path from 'node:path'
import { PrismaClient, KostType, KostStatus, PricePeriod } from '@prisma/client'

const prisma = new PrismaClient()

function parseCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

function normalizeCoordinate(raw: string, kind: 'lat' | 'lng'): number | null {
  if (!raw) return null
  let cleaned = raw.replace(/\s+/g, '').replace(/,/g, '.')
  const isNegative = cleaned.startsWith('-')
  cleaned = cleaned.replace(/-/g, '')

  // Keep only first decimal dot if multiple dots exist
  const parts = cleaned.split('.')
  if (parts.length > 2) {
    cleaned = `${parts[0]}.${parts.slice(1).join('')}`
  }

  let num = Number.parseFloat(cleaned)
  if (Number.isNaN(num)) return null
  if (isNegative) num = -num

  if (kind === 'lat') {
    // Palembang & South Sumatra are south of equator (~ -1.5 to -5.0)
    if (num > 0 && num < 10) {
      num = -num
    }
    if (Math.abs(num) > 10) {
      const digits = cleaned.replace(/\./g, '')
      num = -Number.parseFloat(`${digits.slice(0, 1)}.${digits.slice(1)}`)
    }
  } else {
    // Palembang longitudes are ~ 104.xxx
    if (num > 180) {
      const digits = cleaned.replace(/\./g, '')
      num = Number.parseFloat(`${digits.slice(0, 3)}.${digits.slice(3)}`)
    }
  }

  return Number.parseFloat(num.toFixed(6))
}

function normalizePrice(raw: string): { hargaMin: number | null; hargaMax: number | null; catatan: string | null } {
  if (!raw || !raw.trim()) {
    return { hargaMin: null, hargaMax: null, catatan: null }
  }
  const trimmed = raw.trim()

  // Handle range like "Rp.1-2 juta" or "Rp 2-3 juta"
  const rangeMatch = trimmed.match(/(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*juta/i)
  if (rangeMatch) {
    const min = Math.round(Number.parseFloat(rangeMatch[1].replace(',', '.')) * 1_000_000)
    const max = Math.round(Number.parseFloat(rangeMatch[2].replace(',', '.')) * 1_000_000)
    return { hargaMin: min, hargaMax: max, catatan: trimmed }
  }

  const digits = trimmed.replace(/[^0-9]/g, '')
  if (!digits) return { hargaMin: null, hargaMax: null, catatan: trimmed }

  const value = Number.parseInt(digits, 10)
  return { hargaMin: value, hargaMax: value, catatan: null }
}

function normalizeTipe(raw: string): KostType {
  const val = raw.trim().toLowerCase()
  if (val.includes('putra')) return KostType.PUTRA
  if (val.includes('putri')) return KostType.PUTRI
  return KostType.CAMPUR
}

function extractRegion(alamat: string): { kabupatenKota: string; kecamatan: string | null } {
  const lower = alamat.toLowerCase()
  let kabupatenKota = 'Kota Palembang'
  if (lower.includes('banyuasin')) {
    kabupatenKota = 'Kab. Banyuasin'
  } else if (lower.includes('pemulutan')) {
    kabupatenKota = 'Kab. Ogan Ilir'
  }

  const knownKecamatan: Array<[RegExp, string]> = [
    [/seberang ulu i(?!i)|seberang ulu 1/i, 'Seberang Ulu I'],
    [/seberang ulu ii|seberang ulu 2/i, 'Seberang Ulu II'],
    [/ilir barat\.?\s*i(?!i)|ilir bar\.?\s*i(?!i)/i, 'Ilir Barat I'],
    [/ilir barat\.?\s*ii|ilir bar\.?\s*ii/i, 'Ilir Barat II'],
    [/sukarami/i, 'Sukarami'],
    [/rambutan/i, 'Rambutan'],
    [/pemulutan/i, 'Pemulutan'],
    [/jakabaring/i, 'Jakabaring']
  ]

  for (const [regex, label] of knownKecamatan) {
    if (regex.test(alamat)) {
      return { kabupatenKota, kecamatan: label }
    }
  }

  return { kabupatenKota, kecamatan: null }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

const DEFAULT_FACILITIES = [
  { name: 'WiFi', slug: 'wifi', icon: 'wifi' },
  { name: 'AC', slug: 'ac', icon: 'wind' },
  { name: 'Kamar Mandi Dalam', slug: 'kamar-mandi-dalam', icon: 'bath' },
  { name: 'Parkir Motor', slug: 'parkir-motor', icon: 'bike' },
  { name: 'Parkir Mobil', slug: 'parkir-mobil', icon: 'car' },
  { name: 'Dapur Bersama', slug: 'dapur-bersama', icon: 'utensils' },
  { name: 'Kasur & Lemari', slug: 'kasur-lemari', icon: 'bed-double' },
  { name: 'CCTV 24 Jam', slug: 'cctv', icon: 'shield-check' },
  { name: 'Akses 24 Jam', slug: 'akses-24-jam', icon: 'clock' }
]

async function main() {
  console.log('Seeding master fasilitas...')
  for (const fac of DEFAULT_FACILITIES) {
    await prisma.facility.upsert({
      where: { slug: fac.slug },
      update: { name: fac.name, icon: fac.icon },
      create: fac
    })
  }

  const csvPath = path.resolve(process.cwd(), 'DATAKOST_KELAS_PAGI - Data Kost.csv')
  if (!fs.existsSync(csvPath)) {
    console.warn('File CSV tidak ditemukan:', csvPath)
    return
  }

  const rawContent = fs.readFileSync(csvPath, 'utf-8')
  const lines = rawContent.split(/\r?\n/).filter((l) => l.trim().length > 0)
  const dataLines = lines.slice(1)

  console.log(`Memproses ${dataLines.length} baris data kos dari CSV...`)
  let inserted = 0
  let skipped = 0

  for (let idx = 0; idx < dataLines.length; idx++) {
    const cols = parseCsvLine(dataLines[idx])
    const [rawLat, rawLng, rawNama, rawAlamat, rawJlhKamar, rawTipe, rawHarga, rawNim, rawMhs] = cols

    const latitude = normalizeCoordinate(rawLat, 'lat')
    const longitude = normalizeCoordinate(rawLng, 'lng')

    if (!latitude || !longitude || latitude > -1 || latitude < -5 || longitude < 102 || longitude > 107) {
      console.warn(`Baris ${idx + 2} (${rawNama}) koordinat tidak valid: lat=${rawLat}, lng=${rawLng} -> parsed(${latitude}, ${longitude})`)
      skipped++
      continue
    }

    const nama = (rawNama || `Kos Palembang ${idx + 1}`).trim()
    const alamat = (rawAlamat || 'Palembang, Sumatera Selatan').trim()
    const totalKamar = Math.max(1, Number.parseInt(rawJlhKamar, 10) || 1)
    const tipe = normalizeTipe(rawTipe || '')
    const { hargaMin, hargaMax, catatan } = normalizePrice(rawHarga || '')
    const { kabupatenKota, kecamatan } = extractRegion(alamat)

    const baseSlug = slugify(nama) || `kost-${idx + 1}`
    const slug = `${baseSlug}-${idx + 1}`

    await prisma.kost.upsert({
      where: { slug },
      update: {
        nama,
        alamat,
        latitude,
        longitude,
        totalKamar,
        tipe,
        hargaMin,
        hargaMax,
        hargaCatatan: catatan,
        kabupatenKota,
        kecamatan,
        submittedByNim: rawNim || null,
        submittedByName: rawMhs || null
      },
      create: {
        slug,
        nama,
        alamat,
        provinsi: 'Sumatera Selatan',
        kabupatenKota,
        kecamatan,
        latitude,
        longitude,
        totalKamar,
        kamarTersedia: Math.max(1, Math.floor(totalKamar / 2)),
        tipe,
        hargaMin,
        hargaMax,
        periodeHarga: PricePeriod.BULANAN,
        hargaCatatan: catatan,
        status: KostStatus.APPROVED,
        isVerified: true,
        submittedByNim: rawNim || null,
        submittedByName: rawMhs || null
      }
    })
    inserted++
  }

  console.log(`Seeding selesai: ${inserted} kos masuk/diupdate, ${skipped} dilewati.`)
}

main()
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
