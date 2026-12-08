import { z } from 'zod'
import { KostStatus, KostType, PricePeriod } from '@prisma/client'

const createKostSchema = z.object({
  nama: z.string().min(3, 'Nama kos minimal 3 karakter').max(150),
  deskripsi: z.string().max(2000).optional().nullable(),
  tipe: z.enum(['PUTRA', 'PUTRI', 'CAMPUR']),
  alamat: z.string().min(5, 'Alamat minimal 5 karakter').max(500),
  provinsi: z.string().min(2).max(100).default('Sumatera Selatan'),
  kabupatenKota: z.string().min(2).max(100).default('Kota Palembang'),
  kecamatan: z.string().max(100).optional().nullable(),
  kelurahan: z.string().max(100).optional().nullable(),
  latitude: z.number().min(-11).max(6),
  longitude: z.number().min(95).max(141),
  totalKamar: z.number().int().min(1).max(500),
  kamarTersedia: z.number().int().min(0).max(500),
  hargaMin: z.number().int().min(0).optional().nullable(),
  hargaMax: z.number().int().min(0).optional().nullable(),
  periodeHarga: z.enum(['BULANAN', 'TAHUNAN']).default('BULANAN'),
  hargaCatatan: z.string().max(150).optional().nullable(),
  kontakWa: z.string().max(30).optional().nullable(),
  bebasBanjir: z.boolean().optional().default(true),
  aksesJalan: z.enum(['MOBIL', 'MOTOR']).optional().default('MOTOR'),
  facilityIds: z.array(z.string()).optional().default([]),
  imageUrls: z.array(z.string().url()).optional().default([])
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const body = await readBody(event)

  const parsed = createKostSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Data kos tidak valid'
    })
  }

  const d = parsed.data
  const baseSlug = slugify(d.nama) || 'kost'
  const uniqueSuffix = Date.now().toString(36).slice(-5)
  const slug = `${baseSlug}-${uniqueSuffix}`

  const isAdmin = session.user.role === 'ADMIN'

  const created = await prisma.kost.create({
    data: {
      slug,
      nama: d.nama.trim(),
      deskripsi: d.deskripsi?.trim() || null,
      tipe: d.tipe as KostType,
      alamat: d.alamat.trim(),
      provinsi: d.provinsi.trim(),
      kabupatenKota: d.kabupatenKota.trim(),
      kecamatan: d.kecamatan?.trim() || null,
      kelurahan: d.kelurahan?.trim() || null,
      latitude: d.latitude,
      longitude: d.longitude,
      totalKamar: d.totalKamar,
      kamarTersedia: Math.min(d.kamarTersedia, d.totalKamar),
      hargaMin: d.hargaMin ?? null,
      hargaMax: d.hargaMax ?? d.hargaMin ?? null,
      periodeHarga: d.periodeHarga as PricePeriod,
      hargaCatatan: d.hargaCatatan?.trim() || null,
      kontakWa: d.kontakWa?.trim() || session.user.phone || null,
      bebasBanjir: d.bebasBanjir,
      aksesJalan: d.aksesJalan,
      status: isAdmin ? KostStatus.APPROVED : KostStatus.PENDING,
      isVerified: isAdmin,
      submittedByNim: session.user.nim || null,
      submittedByName: session.user.name,
      userId: session.user.id,
      facilities: {
        create: d.facilityIds.map((facilityId) => ({ facilityId }))
      },
      images: {
        create: d.imageUrls.map((url, idx) => ({
          url,
          isPrimary: idx === 0,
          order: idx
        }))
      }
    }
  })

  return {
    kost: created,
    message: isAdmin
      ? 'Kos berhasil ditambahkan dan langsung tayang.'
      : 'Pengajuan kos berhasil dikirim dan menunggu persetujuan Admin.'
  }
})
