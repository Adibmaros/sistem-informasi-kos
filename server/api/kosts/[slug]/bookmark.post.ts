export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const slug = getRouterParam(event, 'slug')
  if (!slug) throw createError({ statusCode: 400, statusMessage: 'Slug tidak valid' })

  const kost = await prisma.kost.findUnique({ where: { slug }, select: { id: true } })
  if (!kost) throw createError({ statusCode: 404, statusMessage: 'Kos tidak ditemukan' })

  const existing = await prisma.bookmark.findUnique({
    where: {
      userId_kostId: {
        userId: session.user.id,
        kostId: kost.id
      }
    }
  })

  if (existing) {
    await prisma.bookmark.delete({
      where: {
        userId_kostId: {
          userId: session.user.id,
          kostId: kost.id
        }
      }
    })
    return { isBookmarked: false }
  }

  await prisma.bookmark.create({
    data: {
      userId: session.user.id,
      kostId: kost.id
    }
  })
  return { isBookmarked: true }
})
