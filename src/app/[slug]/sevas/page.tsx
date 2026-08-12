import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

interface Props { params: { slug: string } }

export default async function SevasPage({ params }: Props) {
  const temple = await prisma.temple.findUnique({
    where: { slug: params.slug },
    include: {
      sevas: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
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
        <a
          href={`/${params.slug}/donate`}
          className="bg-brand-400 hover:bg-brand-600 text-white px-4 py-2 rounded-lg text-sm transition-colors font-medium"
        >
          Donate
        </a>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-b from-brand-50 to-warm-50 border-b border-brand-100 px-6 md:px-10 py-12 text-center">
        <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-2">Devotional services</p>
        <h1 className="font-display text-4xl font-medium text-stone-900">Sevas & poojas</h1>
        <p className="text-stone-500 text-sm mt-3 max-w-md mx-auto">
          Book a seva online. Confirmation and details will be sent to your email.
        </p>
      </div>

      {/* Sevas grid */}
      <div className="max-w-4xl mx-auto px-6 md:px-10 py-12">
        {temple.sevas.length === 0 ? (
          <p className="text-stone-400 text-sm text-center py-12">No sevas available at this time.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {temple.sevas.map(seva => (
              <a
                key={seva.id}
                href={`/${params.slug}/sevas/${seva.id}`}
                className="bg-white border border-stone-100 hover:border-brand-300 rounded-xl p-5 transition-all hover:shadow-sm group"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-stone-900 group-hover:text-brand-600 transition-colors">
                    {seva.name}
                  </h3>
                  <span className="text-base font-semibold text-brand-600 ml-4 shrink-0">
                    ${(seva.price / 100).toFixed(0)}
                  </span>
                </div>
                {seva.description && (
                  <p className="text-sm text-stone-500 mb-4 leading-relaxed">{seva.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-stone-400 bg-stone-50 px-2.5 py-1 rounded-full">
                    {seva.durationMin} min
                  </span>
                  <span className="text-xs text-brand-500 font-medium group-hover:underline">
                    Book now →
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
