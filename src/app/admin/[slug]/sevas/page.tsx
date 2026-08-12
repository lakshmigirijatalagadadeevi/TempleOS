import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import SevasClient from './SevasClient'

interface Props { params: { slug: string } }

export default async function AdminSevasPage({ params }: Props) {
  const temple = await prisma.temple.findUnique({ where: { slug: params.slug } })
  if (!temple) notFound()

  const sevas = await prisma.seva.findMany({
    where: { templeId: temple.id },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Sevas</h1>
        <p className="text-sm text-stone-400 mt-0.5">Manage pooja types and pricing</p>
      </div>
      <SevasClient sevas={sevas} slug={params.slug} />
    </div>
  )
}
