'use client'

import { useTransition, useState } from 'react'
import type { TempleContent } from '@prisma/client'
import { upsertTempleContent } from '../actions'

interface Props {
  content: TempleContent | null
  slug: string
}

const inputClass = 'w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent'
const labelClass = 'block text-xs text-stone-500 mb-1'

export default function WebsiteClient({ content, slug }: Props) {
  const [pending, startTransition] = useTransition()
  const [saved, setSaved] = useState(false)

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await upsertTempleContent(slug, formData)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    })
  }

  return (
    <form action={handleSubmit} className="flex flex-col gap-5">

      {/* Announcement */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-medium text-stone-900 mb-4">Announcement banner</h2>
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Message</label>
            <input
              name="announcementText"
              defaultValue={content?.announcementText ?? ''}
              className={inputClass}
              placeholder="Temple closed on Monday for maintenance"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
            <input
              name="announcementActive"
              type="checkbox"
              defaultChecked={content?.announcementActive ?? false}
              className="rounded"
            />
            Show banner on temple page
          </label>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-medium text-stone-900 mb-4">Hero section</h2>
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Tagline</label>
            <input
              name="tagline"
              defaultValue={content?.tagline ?? ''}
              className={inputClass}
              placeholder="A place of devotion, culture, and community."
            />
          </div>
          <div>
            <label className={labelClass}>About</label>
            <textarea
              name="aboutText"
              defaultValue={content?.aboutText ?? ''}
              rows={3}
              className={`${inputClass} resize-none`}
              placeholder="A brief description of your temple..."
            />
          </div>
        </div>
      </div>

      {/* Hours */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-medium text-stone-900 mb-4">Temple hours</h2>
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Weekday hours</label>
            <input
              name="weekdayHours"
              defaultValue={content?.weekdayHours ?? ''}
              className={inputClass}
              placeholder="6:00 AM – 12:00 PM, 5:00 PM – 8:30 PM"
            />
          </div>
          <div>
            <label className={labelClass}>Weekend hours</label>
            <input
              name="weekendHours"
              defaultValue={content?.weekendHours ?? ''}
              className={inputClass}
              placeholder="6:00 AM – 1:00 PM, 4:00 PM – 9:00 PM"
            />
          </div>
          <div>
            <label className={labelClass}>Festival note</label>
            <input
              name="festivalNote"
              defaultValue={content?.festivalNote ?? ''}
              className={inputClass}
              placeholder="Extended hours during festivals"
            />
          </div>
        </div>
      </div>

      {/* Contact */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-medium text-stone-900 mb-4">Contact info</h2>
        <div className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Phone</label>
            <input
              name="contactPhone"
              defaultValue={content?.contactPhone ?? ''}
              className={inputClass}
              placeholder="(123) 456-7890"
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              name="contactEmail"
              type="email"
              defaultValue={content?.contactEmail ?? ''}
              className={inputClass}
              placeholder="info@temple.org"
            />
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input
              name="contactAddress"
              defaultValue={content?.contactAddress ?? ''}
              className={inputClass}
              placeholder="123 Temple St, City, ST 12345"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end items-center gap-3 pb-8">
        {saved && <p className="text-sm text-brand-400">Saved!</p>}
        <button
          type="submit"
          disabled={pending}
          className="bg-brand-400 hover:bg-brand-600 disabled:opacity-50 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
        >
          {pending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
