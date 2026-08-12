'use client'

import { usePathname } from 'next/navigation'

const navItems = [
  { key: 'dashboard', label: 'Dashboard', path: '' },
  { key: 'donations', label: 'Donations', path: '/donations' },
  { key: 'sevas', label: 'Sevas', path: '/sevas' },
  { key: 'events', label: 'Events', path: '/events' },
  { key: 'website', label: 'Website', path: '/website' },
  { key: 'assistant', label: 'Assistant', path: '/assistant' },
]

interface Props {
  slug: string
  templeName: string
}

export default function AdminSidebar({ slug, templeName }: Props) {
  const pathname = usePathname()

  return (
    <aside className="w-52 shrink-0 bg-white border-r border-stone-100 flex flex-col min-h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-stone-100">
        <p className="text-sm font-semibold text-stone-900">Sevadesk</p>
        <p className="text-xs text-stone-400 mt-0.5 truncate">{templeName}</p>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5 p-3 flex-1">
        {navItems.map(item => {
          const href = `/admin/${slug}${item.path}`
          const isActive = item.path === ''
            ? pathname === href
            : pathname.startsWith(href)

          return (
            <a
              key={item.key}
              href={href}
              className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-stone-100 text-stone-900 font-medium'
                  : 'text-stone-500 hover:bg-stone-50 hover:text-stone-800'
              }`}
            >
              {item.label}
            </a>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-stone-100">
        <a
          href={`/${slug}`}
          target="_blank"
          className="text-xs text-stone-400 hover:text-brand-600 transition-colors"
        >
          View public page →
        </a>
      </div>
    </aside>
  )
}
