import { Prisma, ReportStatus } from '@prisma/client'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'ADMIN') {
    throw createError({ statusCode: 403, statusMessage: 'Akses khusus Admin' })
  }

  const query = getQuery(event)
  const status = typeof query.status === 'string' && ['OPEN', 'RESOLVED', 'DISMISSED'].includes(query.status)
    ? (query.status as ReportStatus)
    : undefined
  const q = typeof query.q === 'string' ? query.q.trim() : ''

  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10))
  const skip = (page - 1) * limit

  const where: Prisma.KostReportWhereInput = {}
  if (status) where.status = status
  if (q) {
    where.OR = [
      { alasan: { contains: q, mode: 'insensitive' } },
      { detail: { contains: q, mode: 'insensitive' } },
      { kost: { nama: { contains: q, mode: 'insensitive' } } }
    ]
  }

  const [reports, total] = await Promise.all([
    prisma.kostReport.findMany({
      where,
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      skip,
      take: limit,
      include: {
        kost: { select: { id: true, nama: true, slug: true } },
        user: { select: { name: true, email: true } }
      }
    }),
    prisma.kostReport.count({ where })
  ])

  return {
    reports,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  }
})
