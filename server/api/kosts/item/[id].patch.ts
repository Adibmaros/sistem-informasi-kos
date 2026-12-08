import { z } from 'zod'
import { KostType, PricePeriod } from '@prisma/client'

const updateKostSchema = z.object({
  nama: z.string().min(3).max(150).optional(),
  deskripsi: z.string().max(2000).optional().nullable(),
  tipe: z.enum(['PUTRA', 'PUTRI', 'CAMPUR']).optional(),
  alamat: z.string().min(5).max(500).optional(),
  provinsi: z.string().min(2).max(100).optional(),
  kabupatenKota: z.string().min(2).max(100).optional(),
  kecamatan: z.string().max(100).optional().nullable(),
  latitude: z.number().min(-11).max(6).optional(),
  longitude: z.number().min(95).max(141).optional(),
  totalKamar: z.number().int().min(1).max(500).optional(),
  kamarTersedia: z.number().int().min(0).max(500).optional(),
  hargaMin: z.number().int().min(0).optional().nullable(),
  hargaMax: z.number().int().min(0).optional().nullable(),
  periodeHarga: z.enum(['BULANAN', 'TAHUNAN']).optional(),
  kontakWa: z.string().max(30).optional().nullable(),
  bebasBanjir: z.boolean().optional(),
  aksesJalan: z.enum(['MOBIL', 'MOTOR']).optional(),
  facilityIds: z.array(z.string()).optional()
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const existing = await prisma.kost.findUnique({ where: { id } })
  if (!existing) throw createError({ statusCode: 404, statusMessage: 'Kos tidak ditemukan' })

  if (session.user.role !== 'ADMIN' && existing.userId !== session.user.id) {
    throw createError({ statusCode: 403, statusMessage: 'Anda tidak memiliki akses mengubah kos ini' })
  }

  const body = await readBody(event)
  const parsed = updateKostSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Data tidak valid'
    })
  }

  const d = parsed.data

  const updated = await prisma.$transaction(async (tx) => {
    if (d.facilityIds) {
      await tx.kostFacility.deleteMany({ where: { kostId: id } })
    }

    return tx.kost.update({
      where: { id },
      data: {
        ...(d.nama ? { nama: d.nama.trim() } : {}),
        ...(d.deskripsi !== undefined ? { deskripsi: d.deskripsi } : {}),
        ...(d.tipe ? { tipe: d.tipe as KostType } : {}),
        ...(d.alamat ? { alamat: d.alamat.trim() } : {}),
        ...(d.provinsi ? { provinsi: d.provinsi.trim() } : {}),
        ...(d.kabupatenKota ? { kabupatenKota: d.kabupatenKota.trim() } : {}),
        ...(d.kecamatan !== undefined ? { kecamatan: d.kecamatan } : {}),
        ...(d.latitude !== undefined ? { latitude: d.latitude } : {}),
        ...(d.longitude !== undefined ? { longitude: d.longitude } : {}),
        ...(d.totalKamar !== undefined ? { totalKamar: d.totalKamar } : {}),
        ...(d.kamarTersedia !== undefined ? { kamarTersedia: d.kamarTersedia } : {}),
        ...(d.hargaMin !== undefined ? { hargaMin: d.hargaMin } : {}),
        ...(d.hargaMax !== undefined ? { hargaMax: d.hargaMax } : {}),
        ...(d.periodeHarga ? { periodeHarga: d.periodeHarga as PricePeriod } : {}),
        ...(d.kontakWa !== undefined ? { kontakWa: d.kontakWa } : {}),
        ...(d.bebasBanjir !== undefined ? { bebasBanjir: d.bebasBanjir } : {}),
        ...(d.aksesJalan !== undefined ? { aksesJalan: d.aksesJalan } : {}),
        ...(d.facilityIds
          ? {
              facilities: {
                create: d.facilityIds.map((facilityId) => ({ facilityId }))
              }
            }
          : {})
      }
    })
  })

  return { kost: updated }
})
