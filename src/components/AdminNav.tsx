interface Props {
  slug: string
  templeName: string
  active: 'dashboard' | 'sevas' | 'events' | 'donations' | 'website'
}

const links = [
  { key: 'dashboard', label: 'Dashboard', path: '' },
  { key: 'sevas',     label: 'Sevas',     path: '/sevas' },
  { key: 'events',    label: 'Events',    path: '/events' },
  { key: 'donations', label: 'Donations', path: '/donations' },
  { key: 'website',   label: 'Website',   path: '/website' },
]

export default function AdminNav({ slug, templeName, active }: Props) {
  return (
    <div className="flex justify-between items-start mb-8">
      <p className="text-xs text-stone-400 uppercase tracking-wider mt-1">Admin · {templeName}</p>
      <nav className="flex gap-3 text-sm">
        {links.map(link => (
          <a
            key={link.key}
            href={`/admin/${slug}${link.path}`}
            className={link.key === active
              ? 'text-stone-900 font-medium'
              : 'text-stone-500 hover:text-stone-900 transition-colors'
            }
          >
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  )
}
