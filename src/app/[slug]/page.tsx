import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const temple = await getTemple(params.slug)
  if (!temple) return {}
  return {
    title: temple.name,
    description: temple.content?.tagline ?? `Welcome to ${temple.name}`,
  }
}

async function getTemple(slug: string) {
  return prisma.temple.findUnique({
    where: { slug },
    include: {
      content: true,
      sevas: { where: { isActive: true }, orderBy: { sortOrder: 'asc' } },
      events: {
        where: { isPublished: true, startDate: { gte: new Date() } },
        orderBy: { startDate: 'asc' },
        take: 5,
      },
    },
  })
}

export default async function TemplePage({ params }: Props) {
  const temple = await getTemple(params.slug)
  if (!temple) notFound()

  const c = temple.content

  return (
    <div className="min-h-screen bg-warm-50">

      {/* Announcement banner */}
      {c?.announcementActive && c.announcementText && (
        <div className="bg-brand-400 px-6 py-2.5 text-sm text-white text-center font-medium">
          {c.announcementText}
        </div>
      )}

      {/* Nav */}
      <nav className="bg-warm-50 border-b border-brand-100 px-6 md:px-10 py-4 flex justify-between items-center sticky top-0 z-10 backdrop-blur-sm">
        <a href={`/${params.slug}`} className="font-display text-xl font-medium text-stone-900 tracking-wide">
          {temple.name}
        </a>
        <div className="flex items-center gap-6 text-sm">
          <a href={`/${params.slug}/sevas`} className="text-stone-500 hover:text-stone-900 transition-colors hidden sm:block">Sevas</a>
          <a href={`/${params.slug}/events`} className="text-stone-500 hover:text-stone-900 transition-colors hidden sm:block">Events</a>
          <a
            href={`/${params.slug}/donate`}
            className="bg-brand-400 hover:bg-brand-600 text-white px-4 py-2 rounded-lg transition-colors font-medium"
          >
            Donate
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-10 py-20 md:py-28 text-center bg-gradient-to-b from-brand-50 to-warm-50 border-b border-brand-100">
        <div className="flex items-center justify-center gap-3 mb-6">
          <div className="h-px w-8 bg-brand-300" />
          <span className="text-brand-400 text-xs tracking-[0.2em] uppercase font-medium">{temple.name}</span>
          <div className="h-px w-8 bg-brand-300" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-medium text-stone-900 mb-5 max-w-2xl mx-auto leading-tight">
          {c?.tagline ?? `Welcome to ${temple.name}`}
        </h1>
        <p className="text-stone-500 max-w-lg mx-auto leading-relaxed mb-10">
          {c?.aboutText ?? 'A place of devotion, culture, and community.'}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <a
            href={`/${params.slug}/sevas`}
            className="bg-brand-400 hover:bg-brand-600 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            Book a seva
          </a>
          <a
            href={`/${params.slug}/events`}
            className="bg-white border border-stone-200 hover:border-brand-300 text-stone-700 px-6 py-3 rounded-lg text-sm font-medium transition-colors"
          >
            View events
          </a>
        </div>
      </section>

      {/* Hours strip */}
      {(c?.weekdayHours || c?.weekendHours) && (
        <div className="border-b border-brand-100 bg-white py-5 px-6">
          <div className="max-w-3xl mx-auto flex justify-center gap-12 flex-wrap">
            {c.weekdayHours && (
              <div className="text-center">
                <p className="text-xs text-brand-400 uppercase tracking-widest mb-1 font-medium">Weekdays</p>
                <p className="text-stone-700 font-medium">{c.weekdayHours}</p>
              </div>
            )}
            {c.weekendHours && (
              <div className="text-center">
                <p className="text-xs text-brand-400 uppercase tracking-widest mb-1 font-medium">Weekends</p>
                <p className="text-stone-700 font-medium">{c.weekendHours}</p>
              </div>
            )}
            {c?.festivalNote && (
              <div className="text-center">
                <p className="text-xs text-brand-400 uppercase tracking-widest mb-1 font-medium">Festivals</p>
                <p className="text-stone-700 font-medium">{c.festivalNote}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sevas */}
      {temple.sevas.length > 0 && (
        <section className="px-6 md:px-10 py-14 max-w-5xl mx-auto">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-1">Devotional services</p>
              <h2 className="font-display text-2xl font-medium text-stone-900">Sevas & poojas</h2>
            </div>
            <a href={`/${params.slug}/sevas`} className="text-sm text-brand-500 hover:text-brand-700 font-medium transition-colors">
              View all →
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {temple.sevas.map(seva => (
              <a
                key={seva.id}
                href={`/${params.slug}/sevas/${seva.id}`}
                className="bg-white border border-stone-100 hover:border-brand-300 rounded-xl p-4 transition-all hover:shadow-sm group"
              >
                <h3 className="text-sm font-semibold text-stone-900 mb-1.5 group-hover:text-brand-600 transition-colors">
                  {seva.name}
                </h3>
                {seva.description && (
                  <p className="text-xs text-stone-400 mb-3 line-clamp-2 leading-relaxed">{seva.description}</p>
                )}
                <div className="flex justify-between items-center mt-auto">
                  <span className="text-sm font-semibold text-brand-600">${(seva.price / 100).toFixed(0)}</span>
                  <span className="text-xs text-stone-400 bg-stone-50 px-2 py-0.5 rounded-full">{seva.durationMin} min</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Events */}
      {temple.events.length > 0 && (
        <section className="px-6 md:px-10 py-14 max-w-5xl mx-auto border-t border-stone-100">
          <div className="flex justify-between items-end mb-8">
            <div>
              <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-1">What's coming</p>
              <h2 className="font-display text-2xl font-medium text-stone-900">Upcoming events</h2>
            </div>
            <a href={`/${params.slug}/events`} className="text-sm text-brand-500 hover:text-brand-700 font-medium transition-colors">
              View all →
            </a>
          </div>
          <div className="flex flex-col gap-3">
            {temple.events.map(event => {
              const d = new Date(event.startDate)
              return (
                <a
                  key={event.id}
                  href={`/${params.slug}/events/${event.id}`}
                  className="bg-white border border-stone-100 hover:border-brand-300 rounded-xl p-4 flex items-center gap-5 transition-all hover:shadow-sm group"
                >
                  {/* Date block */}
                  <div className="text-center bg-brand-50 rounded-lg px-3 py-2 min-w-[52px] shrink-0">
                    <p className="text-xs text-brand-500 font-semibold uppercase leading-none mb-1">
                      {d.toLocaleString('default', { month: 'short' })}
                    </p>
                    <p className="font-display text-2xl font-medium text-stone-900 leading-none">{d.getDate()}</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-stone-900 group-hover:text-brand-600 transition-colors">{event.title}</p>
                    <p className="text-xs text-stone-400 mt-0.5">
                      {d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      {event.location && ` · ${event.location}`}
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-medium shrink-0 ${
                    event.isPaid
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-brand-50 text-brand-700'
                  }`}>
                    {event.isPaid ? `$${((event.price ?? 0) / 100).toFixed(0)}` : 'Free'}
                  </span>
                </a>
              )
            })}
          </div>
        </section>
      )}

      {/* About */}
      {(c?.aboutText || c?.contactPhone || c?.contactEmail || c?.contactAddress) && (
        <section className="border-t border-stone-100 px-6 md:px-10 py-14 max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row gap-10">
            {c?.aboutText && (
              <div className="flex-2 min-w-0">
                <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-3">About the temple</p>
                <p className="text-stone-600 leading-relaxed text-sm">{c.aboutText}</p>
              </div>
            )}
            {(c?.contactPhone || c?.contactEmail || c?.contactAddress) && (
              <div className="flex-1 min-w-[200px] flex flex-col gap-4">
                <p className="text-xs text-brand-400 uppercase tracking-widest font-medium">Contact</p>
                {c.contactAddress && (
                  <div>
                    <p className="text-xs text-stone-400 mb-0.5">Address</p>
                    <p className="text-sm text-stone-700">{c.contactAddress}</p>
                  </div>
                )}
                {c.contactPhone && (
                  <div>
                    <p className="text-xs text-stone-400 mb-0.5">Phone</p>
                    <a href={`tel:${c.contactPhone}`} className="text-sm text-stone-700 hover:text-brand-600">{c.contactPhone}</a>
                  </div>
                )}
                {c.contactEmail && (
                  <div>
                    <p className="text-xs text-stone-400 mb-0.5">Email</p>
                    <a href={`mailto:${c.contactEmail}`} className="text-sm text-stone-700 hover:text-brand-600">{c.contactEmail}</a>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-brand-100 bg-white mt-4">
        <div className="px-6 py-4 flex justify-between items-center text-xs text-stone-400 flex-wrap gap-2">
          <span>© {new Date().getFullYear()} {temple.name}</span>
          <span className="text-brand-400">Powered by TempleOS</span>
        </div>
      </footer>

    </div>
  )
}
