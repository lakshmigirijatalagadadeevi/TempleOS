import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import DonateClient from './DonateClient'

interface Props { params: { slug: string } }

export default async function DonatePage({ params }: Props) {
  const temple = await prisma.temple.findUnique({
    where: { slug: params.slug },
    include: {
      categories: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
    },
  })
  if (!temple) notFound()

  return (
    <div className="min-h-screen bg-warm-50">
      {/* Nav */}
      <nav className="bg-warm-50 border-b border-brand-100 px-6 md:px-10 py-4 flex justify-between items-center sticky top-0 z-10">
        <a href={`/${params.slug}`} className="font-display text-xl font-medium text-stone-900 tracking-wide">
          {temple.name}
        </a>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-b from-brand-50 to-warm-50 border-b border-brand-100 px-6 py-12 text-center">
        <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-2">Support the temple</p>
        <h1 className="font-display text-4xl font-medium text-stone-900 mb-3">Make a donation</h1>
        <p className="text-stone-500 text-sm max-w-sm mx-auto">
          Your generosity helps us maintain the temple, serve prasad, and keep our community thriving.
        </p>
      </div>

      <DonateClient
        slug={params.slug}
        templeName={temple.name}
        categories={temple.categories.map(c => ({ id: c.id, name: c.name }))}
      />
    </div>
  )
}
