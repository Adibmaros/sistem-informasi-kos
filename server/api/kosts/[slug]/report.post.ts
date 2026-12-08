import { z } from 'zod'

const reportSchema = z.object({
  alasan: z.string().min(3, 'Alasan wajib diisi').max(150),
  detail: z.string().max(1000).optional().nullable()
})

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug tidak valid' })

  const kost = await prisma.kost.findUnique({ where: { slug }, select: { id: true } })
  if (!kost) throw createError({ statusCode: 404, statusMessage: 'Kos tidak ditemukan' })

  const body = await readBody(event)
  const parsed = reportSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Laporan tidak valid'
    })
  }

  const report = await prisma.kostReport.create({
    data: {
      kostId: kost.id,
      userId: session.user?.id || null,
      alasan: parsed.data.alasan.trim(),
      detail: parsed.data.detail?.trim() || null
    }
  })

  return { report, message: 'Terima kasih, laporan Anda akan segera ditinjau Admin.' }
})
