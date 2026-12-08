import { z } from 'zod'
import { ReportStatus } from '@prisma/client'

const reportUpdateSchema = z.object({
  status: z.enum(['OPEN', 'RESOLVED', 'DISMISSED'])
})

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  if (session.user.role !== 'ADMIN') {
    throw createError({ statusCode: 403, statusMessage: 'Akses khusus Admin' })
  }

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, statusMessage: 'ID tidak valid' })

  const body = await readBody(event)
  const parsed = reportUpdateSchema.safeParse(body)
  if (!parsed.success) {
    throw createError({ statusCode: 400, statusMessage: 'Status tidak valid' })
  }

  const updated = await prisma.kostReport.update({
    where: { id },
    data: { status: parsed.data.status as ReportStatus }
  })

  return { report: updated }
})
