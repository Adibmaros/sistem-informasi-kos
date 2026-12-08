export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Slug tidak valid' })
  }

  const session = await getUserSession(event)

  const kost = await prisma.kost.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: [{ isPrimary: 'desc' }, { order: 'asc' }]
      },
      facilities: {
        include: { facility: true }
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, role: true }
          }
        }
      },
      user: {
        select: { id: true, name: true, role: true }
      }
    }
  })

  if (!kost) {
    throw createError({ statusCode: 404, statusMessage: 'Data kos tidak ditemukan' })
  }

  // Hide non-approved kosts unless viewer is owner or admin
  if (
    kost.status !== 'APPROVED' &&
    session.user?.role !== 'ADMIN' &&
    session.user?.id !== kost.userId
  ) {
    throw createError({ statusCode: 404, statusMessage: 'Data kos belum tersedia' })
  }

  let isBookmarked = false
  if (session.user) {
    const bm = await prisma.bookmark.findUnique({
      where: {
        userId_kostId: {
          userId: session.user.id,
          kostId: kost.id
        }
      }
    })
    isBookmarked = Boolean(bm)
  }

  const avgRating =
    kost.reviews.length > 0
      ? Number((kost.reviews.reduce((sum, r) => sum + r.rating, 0) / kost.reviews.length).toFixed(1))
      : null

  return {
    kost: {
      ...kost,
      images:
        kost.images.length > 0
          ? kost.images
          : [{ id: 'placeholder', kostId: kost.id, url: getPlaceholderImage(kost.tipe), isPrimary: true, order: 0 }],
      facilities: kost.facilities.map((f) => f.facility),
      avgRating,
      isBookmarked
    }
  }
})
