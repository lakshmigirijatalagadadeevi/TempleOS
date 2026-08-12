'use client'

import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const PRESET_AMOUNTS = [11, 51, 108, 251]

interface Category { id: string; name: string }

interface Props {
  slug: string
  templeName: string
  categories: Category[]
}

// ─── Step 1: Collect amount + details ───────────────────────────────────────

function DonationForm({ slug, categories, onReady }: {
  slug: string
  categories: Category[]
  onReady: (clientSecret: string) => void
}) {
  const [amount, setAmount] = useState(51)
  const [customAmount, setCustomAmount] = useState('')
  const [isCustom, setIsCustom] = useState(false)
  const [categoryId, setCategoryId] = useState<string>('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const finalAmount = isCustom ? Math.round(parseFloat(customAmount) * 100) : amount * 100
    if (!finalAmount || finalAmount < 100) { setError('Minimum donation is $1.'); return }

    setLoading(true)
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templeSlug: slug,
          amount: finalAmount,
          donorName: name,
          email,
          categoryId: categoryId || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
      onReady(data.clientSecret)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const displayAmount = isCustom ? (parseFloat(customAmount) || 0) : amount

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto px-6 py-10 flex flex-col gap-6">

      {/* Amount pills */}
      <div>
        <p className="text-xs text-stone-500 uppercase tracking-widest font-medium mb-3">Amount</p>
        <div className="flex gap-2 flex-wrap mb-2">
          {PRESET_AMOUNTS.map(a => (
            <button
              key={a}
              type="button"
              onClick={() => { setAmount(a); setIsCustom(false) }}
              className={`px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
                !isCustom && amount === a
                  ? 'bg-brand-400 text-white border-brand-400'
                  : 'border-stone-200 text-stone-700 hover:border-brand-300 bg-white'
              }`}
            >
              ${a}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setIsCustom(true)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
              isCustom
                ? 'bg-brand-400 text-white border-brand-400'
                : 'border-stone-200 text-stone-700 hover:border-brand-300 bg-white'
            }`}
          >
            Other
          </button>
        </div>
        {isCustom && (
          <div className="relative mt-2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">$</span>
            <input
              type="number"
              min="1"
              step="0.01"
              value={customAmount}
              onChange={e => setCustomAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full border border-stone-200 rounded-lg pl-7 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
              autoFocus
            />
          </div>
        )}
      </div>

      {/* Category chips */}
      {categories.length > 0 && (
        <div>
          <p className="text-xs text-stone-500 uppercase tracking-widest font-medium mb-3">Category</p>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setCategoryId('')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                categoryId === ''
                  ? 'bg-brand-50 border-brand-300 text-brand-700'
                  : 'border-stone-200 text-stone-500 hover:border-stone-300 bg-white'
              }`}
            >
              General
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryId(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  categoryId === cat.id
                    ? 'bg-brand-50 border-brand-300 text-brand-700'
                    : 'border-stone-200 text-stone-500 hover:border-stone-300 bg-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Donor info */}
      <div className="flex flex-col gap-3">
        <p className="text-xs text-stone-500 uppercase tracking-widest font-medium">Your details</p>
        <input
          required value={name} onChange={e => setName(e.target.value)}
          placeholder="Full name"
          className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
        />
        <input
          required type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300"
        />
      </div>

      {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium transition-colors"
      >
        {loading ? 'Processing…' : `Donate $${displayAmount}`}
      </button>
    </form>
  )
}

// ─── Step 2: Stripe payment ──────────────────────────────────────────────────

function PaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    setError('')

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required',
    })

    if (error) {
      setError(error.message ?? 'Payment failed.')
      setLoading(false)
    } else {
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto px-6 py-10 flex flex-col gap-4">
      <PaymentElement />
      {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      <button
        type="submit"
        disabled={loading || !stripe}
        className="w-full bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium transition-colors mt-2"
      >
        {loading ? 'Processing…' : 'Confirm donation'}
      </button>
    </form>
  )
}

// ─── Main orchestrator ───────────────────────────────────────────────────────

export default function DonateClient({ slug, templeName, categories }: Props) {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (done) {
    return (
      <div className="max-w-md mx-auto px-6 py-16 text-center">
        <div className="text-4xl mb-4">🙏</div>
        <h2 className="font-display text-2xl font-medium text-stone-900 mb-2">Thank you</h2>
        <p className="text-stone-500 text-sm mb-6">Your donation to {templeName} has been received. A receipt will be sent to your email.</p>
        <a href={`/${slug}`} className="text-brand-500 hover:text-brand-700 text-sm font-medium">← Back to temple</a>
      </div>
    )
  }

  if (clientSecret) {
    return (
      <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
        <div className="max-w-md mx-auto px-6 pt-6">
          <button onClick={() => setClientSecret(null)} className="text-sm text-stone-400 hover:text-stone-600 mb-2">← Back</button>
        </div>
        <PaymentForm onSuccess={() => setDone(true)} />
      </Elements>
    )
  }

  return (
    <DonationForm
      slug={slug}
      categories={categories}
      onReady={secret => setClientSecret(secret)}
    />
  )
}
