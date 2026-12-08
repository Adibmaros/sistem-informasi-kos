import { z } from 'zod'

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  komentar: z.string().min(3, 'Ulasan minimal 3 karakter').max(1000)
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug tidak valid' })

  const kost = await prisma.kost.findUnique({ where: { slug }, select: { id: true } })
  if (!kost) throw createError({ statusCode: 404, statusMessage: 'Kos tidak ditemukan' })

  const body = await readBody(event)
  const parsed = reviewSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Data ulasan tidak valid'
    })
  }

  const review = await prisma.review.create({
    data: {
      kostId: kost.id,
      userId: session.user.id,
      rating: parsed.data.rating,
      komentar: parsed.data.komentar.trim()
    },
    include: {
      user: { select: { id: true, name: true, role: true } }
    }
  })

  return { review }
})
