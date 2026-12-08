import { KostStatus, KostType, Prisma } from '@prisma/client'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'ADMIN') {
    throw createError({ statusCode: 403, statusMessage: 'Akses khusus Admin' })
  }

  const query = getQuery(event)
  const status = typeof query.status === 'string' && ['APPROVED', 'PENDING', 'REJECTED'].includes(query.status)
    ? (query.status as KostStatus)
    : undefined
  const tipe = typeof query.tipe === 'string' && ['PUTRA', 'PUTRI', 'CAMPUR'].includes(query.tipe)
    ? (query.tipe as KostType)
    : undefined
  const q = typeof query.q === 'string' ? query.q.trim() : ''

  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12))
  const skip = (page - 1) * limit

  const where: Prisma.KostWhereInput = {}
  if (status) where.status = status
  if (tipe) where.tipe = tipe
  if (q) {
    where.OR = [
      { nama: { contains: q, mode: 'insensitive' } },
      { alamat: { contains: q, mode: 'insensitive' } },
      { kecamatan: { contains: q, mode: 'insensitive' } },
      { kabupatenKota: { contains: q, mode: 'insensitive' } },
      { submittedByName: { contains: q, mode: 'insensitive' } }
    ]
  }

  const [kosts, filteredTotal, countsRaw, openReports] = await Promise.all([
    prisma.kost.findMany({
      where,
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      skip,
      take: limit,
      include: {
        user: { select: { name: true, email: true } },
        _count: { select: { reports: true, reviews: true } }
      }
    }),
    prisma.kost.count({ where }),
    prisma.kost.groupBy({
      by: ['status'],
      _count: { id: true }
    }),
    prisma.kostReport.count({ where: { status: 'OPEN' } })
  ])

  const counts = { APPROVED: 0, PENDING: 0, REJECTED: 0 }
  for (const row of countsRaw) {
    counts[row.status] = row._count.id
  }

  return {
    kosts,
    pagination: {
      page,
      limit,
      total: filteredTotal,
      totalPages: Math.max(1, Math.ceil(filteredTotal / limit))
    },
    stats: {
      ...counts,
      total: counts.APPROVED + counts.PENDING + counts.REJECTED,
      openReports
    }
  }
})
