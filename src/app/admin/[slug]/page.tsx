import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'

interface Props { params: { slug: string } }

export default async function AdminDashboardPage({ params }: Props) {
  const temple = await prisma.temple.findUnique({ where: { slug: params.slug } })
  if (!temple) notFound()

  const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0)
  const todayEnd   = new Date(); todayEnd.setHours(23, 59, 59, 999)

  const [todayBookings, recentDonations, upcomingEvents] = await Promise.all([
    prisma.sevaBooking.findMany({
      where: {
        slot: { seva: { templeId: temple.id }, date: { gte: todayStart, lte: todayEnd } },
        status: { in: ['CONFIRMED', 'PENDING'] },
      },
      include: { slot: { include: { seva: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.donation.findMany({
      where: { templeId: temple.id, status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { category: true },
    }),
    prisma.event.findMany({
      where: { templeId: temple.id, isPublished: true, startDate: { gte: new Date() } },
      orderBy: { startDate: 'asc' },
      take: 3,
    }),
  ])

  const todayTotal = await prisma.donation.aggregate({
    where: { templeId: temple.id, status: 'COMPLETED', createdAt: { gte: todayStart, lte: todayEnd } },
    _sum: { amount: true },
  })

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-stone-900">{getGreeting()}</h1>
        <p className="text-sm text-stone-400 mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Today's bookings", value: todayBookings.length },
          { label: 'Donations today', value: `$${((todayTotal._sum.amount ?? 0) / 100).toFixed(0)}` },
          { label: 'Upcoming events', value: upcomingEvents.length },
        ].map(m => (
          <div key={m.label} className="bg-white border border-stone-100 rounded-xl p-4">
            <p className="text-xs text-stone-400 mb-1">{m.label}</p>
            <p className="text-2xl font-semibold text-stone-900">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Today's sevas */}
      <div className="bg-white border border-stone-100 rounded-xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Today's sevas</h2>
        {todayBookings.length === 0 ? (
          <p className="text-sm text-stone-400">No bookings today yet.</p>
        ) : (
          <div className="divide-y divide-stone-50">
            {todayBookings.map(b => (
              <div key={b.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-stone-900">{b.slot.seva.name} — {b.devoteeName}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {b.slot.startTime}{b.gotra && ` · Gotra: ${b.gotra}`}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                  b.status === 'CONFIRMED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {b.status === 'CONFIRMED' ? 'Confirmed' : 'Pending'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent donations */}
      <div className="bg-white border border-stone-100 rounded-xl p-5 mb-4">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Recent donations</h2>
        {recentDonations.length === 0 ? (
          <p className="text-sm text-stone-400">No donations yet.</p>
        ) : (
          <div className="divide-y divide-stone-50">
            {recentDonations.map(d => (
              <div key={d.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-stone-900">{d.category?.name ?? 'General'} — ${(d.amount / 100).toFixed(0)}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {d.donorName} · {new Date(d.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-emerald-50 text-emerald-700">Complete</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming events */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Upcoming events</h2>
        {upcomingEvents.length === 0 ? (
          <p className="text-sm text-stone-400">No upcoming events. <a href={`/admin/${params.slug}/events`} className="text-brand-500 hover:underline">Add one</a></p>
        ) : (
          <div className="divide-y divide-stone-50">
            {upcomingEvents.map(e => (
              <div key={e.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm text-stone-900">{e.title}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {new Date(e.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${e.isPaid ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {e.isPaid ? `$${((e.price ?? 0) / 100).toFixed(0)}` : 'Free'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}
