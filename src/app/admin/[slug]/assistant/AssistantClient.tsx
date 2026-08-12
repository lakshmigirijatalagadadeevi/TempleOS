'use client'

import { useState, useRef, useEffect } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface FlyerData {
  eventTitle: string
  date: string
  time?: string
  location?: string
  description?: string
  price?: string
}

const SUGGESTIONS = [
  'Add Abhishekam seva, $51, 45 minutes',
  'Create a Rama Navami event on April 17 at 10am, free',
  'Set announcement: Temple closed Monday for maintenance',
  'Generate a flyer for Ugadi celebrations on April 20',
]

function Flyer({ data, templeName, onClose }: { data: FlyerData; templeName: string; onClose: () => void }) {
  function handlePrint() {
    const win = window.open('', '_blank')!
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Flyer — ${data.eventTitle}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600&family=Inter:wght@400;500&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Inter', sans-serif; background: #fff; }
          .page { width: 8.5in; min-height: 11in; padding: 0.75in; display: flex; flex-direction: column; align-items: center; text-align: center; }
          .border { width: 100%; flex: 1; border: 3px solid #E8711C; border-radius: 8px; padding: 60px 48px; display: flex; flex-direction: column; align-items: center; gap: 24px; }
          .temple { font-family: 'Cormorant Garamond', serif; font-size: 15px; color: #E8711C; letter-spacing: 0.15em; text-transform: uppercase; }
          .divider { width: 60px; height: 2px; background: #E8711C; margin: 0 auto; }
          .title { font-family: 'Cormorant Garamond', serif; font-size: 44px; font-weight: 500; color: #1c1917; line-height: 1.2; }
          .meta { display: flex; flex-direction: column; gap: 10px; }
          .meta-row { font-size: 16px; color: #44403c; }
          .meta-label { font-weight: 500; color: #1c1917; margin-right: 4px; }
          .desc { font-size: 15px; color: #57534e; line-height: 1.7; max-width: 480px; }
          .badge { background: #FFF8F0; border: 1.5px solid #E8711C; color: #E8711C; padding: 8px 24px; border-radius: 99px; font-size: 15px; font-weight: 500; }
          .footer { font-size: 12px; color: #a8a29e; margin-top: auto; }
          @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="border">
            <div class="temple">${templeName}</div>
            <div class="divider"></div>
            <div class="title">${data.eventTitle}</div>
            <div class="divider"></div>
            <div class="meta">
              <div class="meta-row"><span class="meta-label">Date:</span>${data.date}</div>
              ${data.time ? `<div class="meta-row"><span class="meta-label">Time:</span>${data.time}</div>` : ''}
              ${data.location ? `<div class="meta-row"><span class="meta-label">Location:</span>${data.location}</div>` : ''}
              ${data.price ? `<div class="meta-row"><span class="meta-label">Entry:</span>${data.price}</div>` : ''}
            </div>
            ${data.description ? `<div class="desc">${data.description}</div>` : ''}
            <div class="badge">All devotees welcome</div>
            <div class="footer">Powered by Sevadesk</div>
          </div>
        </div>
        <script>window.onload = () => { window.print() }</script>
      </body>
      </html>
    `)
    win.document.close()
  }

  return (
    <div className="mt-3 border border-brand-200 rounded-xl overflow-hidden bg-brand-50">
      {/* Flyer preview */}
      <div className="p-6 text-center border-b border-brand-100">
        <p className="text-xs text-brand-400 uppercase tracking-widest font-medium mb-4">{templeName}</p>
        <div className="w-8 h-0.5 bg-brand-300 mx-auto mb-4" />
        <h3 className="font-display text-2xl font-medium text-stone-900 mb-4">{data.eventTitle}</h3>
        <div className="w-8 h-0.5 bg-brand-300 mx-auto mb-4" />
        <div className="flex flex-col gap-1.5 text-sm text-stone-600 mb-4">
          <p><span className="font-medium text-stone-800">Date:</span> {data.date}</p>
          {data.time && <p><span className="font-medium text-stone-800">Time:</span> {data.time}</p>}
          {data.location && <p><span className="font-medium text-stone-800">Location:</span> {data.location}</p>}
          {data.price && <p><span className="font-medium text-stone-800">Entry:</span> {data.price}</p>}
        </div>
        {data.description && (
          <p className="text-xs text-stone-500 leading-relaxed max-w-xs mx-auto">{data.description}</p>
        )}
      </div>
      <div className="px-4 py-3 flex gap-2 justify-end">
        <button onClick={onClose} className="text-xs text-stone-400 hover:text-stone-600 px-3 py-1.5">
          Dismiss
        </button>
        <button
          onClick={handlePrint}
          className="text-xs bg-brand-400 hover:bg-brand-600 text-white px-4 py-1.5 rounded-lg font-medium transition-colors"
        >
          Print / Save as PDF
        </button>
      </div>
    </div>
  )
}

export default function AssistantClient({ slug }: { slug: string }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [flyer, setFlyer] = useState<FlyerData | null>(null)
  const [templeName, setTempleName] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function send(text: string) {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', content: text }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)
    setFlyer(null)

    try {
      const res = await fetch('/api/admin/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          messages: next.map(m => ({ role: m.role, content: m.content })),
        }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.message }])
      if (data.flyerData) {
        setFlyer(data.flyerData)
        setTempleName(data.flyerData.templeName ?? '')
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">

        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
            <div>
              <p className="text-stone-400 text-sm mb-4">Try asking:</p>
              <div className="flex flex-col gap-2">
                {SUGGESTIONS.map(s => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-sm text-stone-600 bg-white border border-stone-100 hover:border-brand-300 hover:text-brand-600 px-4 py-2.5 rounded-lg transition-colors text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-sm rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-400 text-white rounded-br-sm'
                : 'bg-white border border-stone-100 text-stone-800 rounded-bl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-stone-100 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1 items-center h-4">
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 bg-stone-300 rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}

        {flyer && (
          <div className="flex justify-start w-full max-w-sm">
            <Flyer data={flyer} templeName={templeName} onClose={() => setFlyer(null)} />
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-stone-100 px-6 py-4 bg-white">
        <form
          onSubmit={e => { e.preventDefault(); send(input) }}
          className="flex gap-3"
        >
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Add Abhishekam seva, $51, 45 minutes…"
            disabled={loading}
            className="flex-1 border border-stone-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-brand-400 hover:bg-brand-600 disabled:opacity-40 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
