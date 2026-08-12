export default function HomePage() {
  return (
    <main className="min-h-screen bg-warm-50 flex flex-col">

      {/* Nav */}
      <nav className="px-8 py-5 flex justify-between items-center border-b border-brand-100">
        <span className="font-display text-lg font-medium text-stone-800 tracking-wide">TempleOS</span>
        <a
          href="mailto:hello@templeos.org"
          className="text-sm text-brand-600 hover:text-brand-800 font-medium transition-colors"
        >
          Get early access →
        </a>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-28 text-center">

        {/* Decorative divider */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-10 bg-brand-200" />
          <span className="text-brand-400 text-xs tracking-[0.25em] uppercase font-medium">Designed for temples</span>
          <div className="h-px w-10 bg-brand-200" />
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-medium text-stone-900 mb-6 max-w-2xl leading-tight">
          Simple operations for Hindu temples
        </h1>

        <p className="text-stone-500 text-lg max-w-md mb-10 leading-relaxed">
          Donations, seva bookings, and events — in one focused platform.
          Built for temples, not for enterprises.
        </p>

        <a
          href="mailto:hello@templeos.org"
          className="inline-block bg-brand-400 hover:bg-brand-600 text-white px-8 py-3.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          Get early access
        </a>

        <p className="mt-5 text-sm text-stone-400">
          Open source · Free to start
        </p>

        {/* Feature strip */}
        <div className="mt-20 flex items-center gap-8 flex-wrap justify-center">
          {['Seva bookings', 'Online donations', 'Event management', 'Admin dashboard', 'Confirmation emails'].map(f => (
            <div key={f} className="flex items-center gap-2 text-sm text-stone-500">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 inline-block" />
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="px-8 py-5 border-t border-brand-100 text-xs text-stone-400 text-center">
        © {new Date().getFullYear()} TempleOS · MIT License
      </footer>

    </main>
  )
}
