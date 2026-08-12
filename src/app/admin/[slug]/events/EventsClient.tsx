'use client'

import { useTransition } from 'react'
import type { Event as PrismaEvent } from '@prisma/client'
import { createEvent, toggleEventPublished, deleteEvent } from '../actions'

interface Props {
  events: PrismaEvent[]
  slug: string
}

export default function EventsClient({ events, slug }: Props) {
  const [pending, startTransition] = useTransition()

  function handleTogglePublished(id: string, isPublished: boolean) {
    startTransition(async () => {
      const fd = new FormData()
      fd.set('id', id)
      fd.set('isPublished', String(!isPublished))
      await toggleEventPublished(slug, fd)
    })
  }

  function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    startTransition(async () => {
      const fd = new FormData()
      fd.set('id', id)
      await deleteEvent(slug, fd)
    })
  }

  const createEventAction = createEvent.bind(null, slug)

  return (
    <>
      <div className="bg-white border border-stone-100 rounded-xl mb-6 divide-y divide-stone-50">
        {events.length === 0 ? (
          <p className="text-sm text-stone-400 p-5">No events yet. Add one below.</p>
        ) : events.map(event => (
          <div key={event.id} className="flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-medium text-stone-900">{event.title}</p>
              <p className="text-xs text-stone-400 mt-0.5">
                {new Date(event.startDate).toLocaleDateString('en-US', {
                  month: 'short', day: 'numeric', year: 'numeric',
                })}
                {event.location && ` · ${event.location}`}
                {event.isPaid && event.price != null && ` · $${(event.price / 100).toFixed(0)}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleTogglePublished(event.id, event.isPublished)}
                disabled={pending}
                className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                  event.isPublished
                    ? 'bg-brand-50 text-brand-800 hover:bg-brand-100'
                    : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                }`}
              >
                {event.isPublished ? 'Published' : 'Draft'}
              </button>
              <button
                onClick={() => handleDelete(event.id, event.title)}
                disabled={pending}
                className="text-xs text-stone-400 hover:text-red-500 transition-colors px-1"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-medium text-stone-900 mb-4">Add event</h2>
        <form action={createEventAction} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Title *</label>
              <input
                name="title"
                required
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                placeholder="Navaratri Celebrations"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Start date *</label>
              <input
                name="startDate"
                type="datetime-local"
                required
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Location</label>
              <input
                name="location"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                placeholder="Main Hall"
              />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Description</label>
              <input
                name="description"
                className="w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
              <input name="isPaid" type="checkbox" className="rounded" />
              Paid event
            </label>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              className="border border-stone-200 rounded-lg px-3 py-2 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
              placeholder="Price ($)"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending}
              className="bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              Add event
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
