import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import BookingClient from './BookingClient'

interface Props { params: { slug: string; sevaId: string } }

export default async function SevaBookingPage({ params }: Props) {
  const seva = await prisma.seva.findUnique({
    where: { id: params.sevaId },
    include: { temple: true },
  })

  if (!seva || !seva.isActive || seva.temple.slug !== params.slug) notFound()

  return (
    <div className="min-h-screen bg-warm-50">

      {/* Nav */}
      <nav className="bg-warm-50 border-b border-brand-100 px-6 md:px-10 py-4 flex items-center gap-4 sticky top-0 z-10">
        <a href={`/${params.slug}/sevas`} className="text-stone-400 hover:text-stone-600 text-sm transition-colors">
          ← Sevas
        </a>
        <span className="text-stone-200">|</span>
        <a href={`/${params.slug}`} className="font-display text-lg font-medium text-stone-900">
          {seva.temple.name}
        </a>
      </nav>

      {/* Seva summary */}
      <div className="bg-gradient-to-b from-brand-50 to-warm-50 border-b border-brand-100 px-6 py-10 text-center">
        <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-2">Book a seva</p>
        <h1 className="font-display text-3xl font-medium text-stone-900 mb-1">{seva.name}</h1>
        {seva.description && (
          <p className="text-stone-500 text-sm max-w-sm mx-auto mt-2">{seva.description}</p>
        )}
        <p className="text-brand-600 font-semibold mt-3">
          ${(seva.price / 100).toFixed(0)} · {seva.durationMin} min
        </p>
      </div>

      <BookingClient
        sevaId={seva.id}
        sevaName={seva.name}
        price={seva.price}
        slug={params.slug}
        templeName={seva.temple.name}
      />
    </div>
  )
}
