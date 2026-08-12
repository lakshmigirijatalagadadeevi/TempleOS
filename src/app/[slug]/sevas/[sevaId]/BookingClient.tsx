'use client'

import { useState } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

const inputClass = 'w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 bg-white'
const labelClass = 'block text-xs text-stone-500 mb-1.5 font-medium'

interface Props {
  sevaId: string
  sevaName: string
  price: number
  slug: string
  templeName: string
}

// ─── Step 1: Booking form ────────────────────────────────────────────────────

function BookingForm({ sevaId, price, onReady }: {
  sevaId: string
  price: number
  onReady: (clientSecret: string, bookingId: string) => void
}) {
  const today = new Date().toISOString().split('T')[0]

  const [date, setDate]                   = useState('')
  const [devoteeName, setDevoteeName]     = useState('')
  const [phone, setPhone]                 = useState('')
  const [email, setEmail]                 = useState('')
  const [gotra, setGotra]                 = useState('')
  const [nakshatra, setNakshatra]         = useState('')
  const [additionalNames, setAdditional]  = useState('')
  const [address, setAddress]             = useState('')
  const [loading, setLoading]             = useState(false)
  const [error, setError]                 = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sevaId,
          date,
          devoteeName,
          email,
          phone:           phone || undefined,
          gotra:           gotra || undefined,
          nakshatra:       nakshatra || undefined,
          additionalNames: additionalNames || undefined,
          address:         address || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong')
      onReady(data.clientSecret, data.bookingId)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-6 py-10 flex flex-col gap-5">

      {/* Program date */}
      <div>
        <label className={labelClass}>Program date *</label>
        <input
          type="date"
          required
          min={today}
          value={date}
          onChange={e => setDate(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Personal details */}
      <div className="bg-white border border-stone-100 rounded-xl p-5 flex flex-col gap-4">
        <p className="text-sm font-semibold text-stone-900">Personal details</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className={labelClass}>Full name *</label>
            <input
              required value={devoteeName} onChange={e => setDevoteeName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Mobile number *</label>
            <input
              required type="tel" value={phone} onChange={e => setPhone(e.target.value)}
              placeholder="(123) 456-7890"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Email *</label>
            <input
              required type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@email.com"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Gotra</label>
            <input
              value={gotra} onChange={e => setGotra(e.target.value)}
              placeholder="e.g. Kashyapa"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Nakshatra</label>
            <input
              value={nakshatra} onChange={e => setNakshatra(e.target.value)}
              placeholder="e.g. Rohini"
              className={inputClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Additional names (family members included)</label>
            <input
              value={additionalNames} onChange={e => setAdditional(e.target.value)}
              placeholder="e.g. Priya, Arjun"
              className={inputClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Address</label>
            <input
              value={address} onChange={e => setAddress(e.target.value)}
              placeholder="Street, City, State, ZIP"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium transition-colors"
      >
        {loading ? 'Processing…' : `Continue to payment — $${(price / 100).toFixed(0)}`}
      </button>
    </form>
  )
}

// ─── Step 2: Payment ─────────────────────────────────────────────────────────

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
    <form onSubmit={handleSubmit} className="max-w-lg mx-auto px-6 py-10 flex flex-col gap-4">
      <PaymentElement />
      {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      <button
        type="submit"
        disabled={loading || !stripe}
        className="w-full bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white py-3 rounded-lg font-medium transition-colors mt-2"
      >
        {loading ? 'Processing…' : 'Confirm booking'}
      </button>
    </form>
  )
}

// ─── Step 3: Confirmation ────────────────────────────────────────────────────

function Confirmation({ sevaName, slug }: { sevaName: string; slug: string }) {
  return (
    <div className="max-w-lg mx-auto px-6 py-16 text-center">
      <div className="text-4xl mb-4">🙏</div>
      <h2 className="font-display text-2xl font-medium text-stone-900 mb-2">Booking confirmed</h2>
      <p className="text-stone-500 text-sm mb-2">
        Your <strong>{sevaName}</strong> has been booked.
      </p>
      <p className="text-stone-400 text-sm mb-8">A confirmation will be sent to your email.</p>
      <a href={`/${slug}`} className="text-brand-500 hover:text-brand-700 text-sm font-medium">
        ← Back to temple
      </a>
    </div>
  )
}

// ─── Main ────────────────────────────────────────────────────────────────────

export default function BookingClient({ sevaId, sevaName, price, slug }: Props) {
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (done) return <Confirmation sevaName={sevaName} slug={slug} />

  if (clientSecret) {
    return (
      <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
        <div className="max-w-lg mx-auto px-6 pt-6">
          <button onClick={() => setClientSecret(null)} className="text-sm text-stone-400 hover:text-stone-600">
            ← Back
          </button>
        </div>
        <PaymentForm onSuccess={() => setDone(true)} />
      </Elements>
    )
  }

  return (
    <BookingForm
      sevaId={sevaId}
      price={price}
      onReady={(secret) => setClientSecret(secret)}
    />
  )
}
