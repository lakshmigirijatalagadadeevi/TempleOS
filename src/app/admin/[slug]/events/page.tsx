import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import EventsClient from './EventsClient'

interface Props { params: { slug: string } }

export default async function AdminEventsPage({ params }: Props) {
  const temple = await prisma.temple.findUnique({ where: { slug: params.slug } })
  if (!temple) notFound()

  const events = await prisma.event.findMany({
    where: { templeId: temple.id },
    orderBy: { startDate: 'desc' },
  })

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Events</h1>
        <p className="text-sm text-stone-400 mt-0.5">Festivals, classes, and special poojas</p>
      </div>
      <EventsClient events={events} slug={params.slug} />
    </div>
  )
}
