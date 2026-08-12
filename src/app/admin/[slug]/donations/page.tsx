import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { createCategory, deleteCategory } from '../actions'

interface Props { params: { slug: string } }

export default async function AdminDonationsPage({ params }: Props) {
  const temple = await prisma.temple.findUnique({ where: { slug: params.slug } })
  if (!temple) notFound()

  const [donations, categories] = await Promise.all([
    prisma.donation.findMany({
      where: { templeId: temple.id },
      include: { category: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    }),
    prisma.donationCategory.findMany({
      where: { templeId: temple.id },
      orderBy: { sortOrder: 'asc' },
    }),
  ])

  const totalReceived = donations
    .filter(d => d.status === 'COMPLETED')
    .reduce((sum, d) => sum + d.amount, 0)

  const createCategoryAction = createCategory.bind(null, params.slug)
  const deleteCategoryAction = deleteCategory.bind(null, params.slug)

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-xl font-semibold text-stone-900">Donations</h1>
          <p className="text-sm text-stone-400 mt-0.5">Total received: <span className="font-medium text-stone-700">${(totalReceived / 100).toFixed(0)}</span></p>
        </div>
      </div>

      {/* Donations table */}
      <div className="bg-white border border-stone-100 rounded-xl mb-5 divide-y divide-stone-50">
        {donations.length === 0 ? (
          <p className="text-sm text-stone-400 p-5">No donations yet.</p>
        ) : donations.map(d => (
          <div key={d.id} className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-medium text-stone-900">
                {d.donorName} — ${(d.amount / 100).toFixed(0)}
              </p>
              <p className="text-xs text-stone-400 mt-0.5">
                {d.category?.name ?? 'General'} ·{' '}
                {new Date(d.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} ·{' '}
                {d.email}
              </p>
            </div>
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              d.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700'
              : d.status === 'PENDING'  ? 'bg-amber-50 text-amber-700'
              : 'bg-stone-100 text-stone-500'
            }`}>
              {d.status.charAt(0) + d.status.slice(1).toLowerCase()}
            </span>
          </div>
        ))}
      </div>

      {/* Categories */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Donation categories</h2>

        {/* Category list */}
        {categories.length === 0 ? (
          <p className="text-sm text-stone-400 mb-4">No categories yet.</p>
        ) : (
          <div className="divide-y divide-stone-50 mb-4">
            {categories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-stone-800">{cat.name}</span>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={cat.id} />
                  <button type="submit" className="text-xs text-stone-300 hover:text-red-400 transition-colors">
                    Remove
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}

        {/* Add category */}
        <form action={createCategoryAction} className="flex gap-2">
          <input
            name="name"
            required
            placeholder="e.g. Annadanam"
            className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-300"
          />
          <button type="submit" className="bg-stone-900 hover:bg-stone-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
            Add category
          </button>
        </form>
      </div>
    </div>
  )
}
