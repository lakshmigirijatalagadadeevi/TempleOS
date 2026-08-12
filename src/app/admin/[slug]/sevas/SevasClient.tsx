'use client'

import { useTransition, useState } from 'react'
import type { Seva } from '@prisma/client'
import { createSeva, toggleSevaActive, deleteSeva, updateSeva } from '../actions'

interface Props {
  sevas: Seva[]
  slug: string
}

const inputClass = 'w-full border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-300'

export default function SevasClient({ sevas, slug }: Props) {
  const [pending, startTransition] = useTransition()
  const [editingId, setEditingId] = useState<string | null>(null)

  const createSevaAction = createSeva.bind(null, slug)

  function handleToggle(id: string, isActive: boolean) {
    startTransition(async () => {
      const fd = new FormData()
      fd.set('id', id)
      fd.set('isActive', String(!isActive))
      await toggleSevaActive(slug, fd)
    })
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return
    startTransition(async () => {
      const fd = new FormData()
      fd.set('id', id)
      await deleteSeva(slug, fd)
    })
  }

  function handleUpdate(id: string, formData: FormData) {
    startTransition(async () => {
      await updateSeva(slug, id, formData)
      setEditingId(null)
    })
  }

  return (
    <>
      {/* Seva list */}
      <div className="bg-white border border-stone-100 rounded-xl mb-5 divide-y divide-stone-50">
        {sevas.length === 0 ? (
          <p className="text-sm text-stone-400 p-5">No sevas yet. Add one below.</p>
        ) : sevas.map(seva => (
          <div key={seva.id}>
            {editingId === seva.id ? (
              /* Inline edit form */
              <form
                onSubmit={e => { e.preventDefault(); handleUpdate(seva.id, new FormData(e.currentTarget)) }}
                className="p-4 bg-stone-50"
              >
                <p className="text-xs font-medium text-stone-500 mb-3">Editing: {seva.name}</p>
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="col-span-2">
                    <label className="block text-xs text-stone-500 mb-1">Name</label>
                    <input name="name" defaultValue={seva.name} required className={inputClass} />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-stone-500 mb-1">Description</label>
                    <input name="description" defaultValue={seva.description ?? ''} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-500 mb-1">Price ($)</label>
                    <input name="price" type="number" min="0" step="0.01" defaultValue={(seva.price / 100).toFixed(2)} required className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs text-stone-500 mb-1">Duration (min)</label>
                    <input name="durationMin" type="number" min="1" defaultValue={seva.durationMin} required className={inputClass} />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setEditingId(null)} className="text-sm px-3 py-1.5 border border-stone-200 rounded-lg text-stone-500 hover:bg-stone-100">
                    Cancel
                  </button>
                  <button type="submit" disabled={pending} className="text-sm px-3 py-1.5 bg-stone-900 text-white rounded-lg hover:bg-stone-700 disabled:opacity-50">
                    Save changes
                  </button>
                </div>
              </form>
            ) : (
              /* Normal row */
              <div className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm font-medium text-stone-900">{seva.name}</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    ${(seva.price / 100).toFixed(0)} · {seva.durationMin} min
                    {seva.description && ` · ${seva.description}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingId(seva.id)}
                    className="text-xs px-2.5 py-1 border border-stone-200 rounded-lg text-stone-500 hover:bg-stone-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggle(seva.id, seva.isActive)}
                    disabled={pending}
                    className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                      seva.isActive
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'bg-stone-100 text-stone-400 hover:bg-stone-200'
                    }`}
                  >
                    {seva.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => handleDelete(seva.id, seva.name)}
                    disabled={pending}
                    className="text-xs text-stone-300 hover:text-red-400 transition-colors px-1"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add seva form */}
      <div className="bg-white border border-stone-100 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-stone-900 mb-4">Add seva</h2>
        <form action={createSevaAction} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Name *</label>
              <input name="name" required className={inputClass} placeholder="Abhishekam" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Duration (min) *</label>
              <input name="durationMin" type="number" required min="1" className={inputClass} placeholder="30" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-stone-500 mb-1">Price ($) *</label>
              <input name="price" type="number" required min="0" step="0.01" className={inputClass} placeholder="25.00" />
            </div>
            <div>
              <label className="block text-xs text-stone-500 mb-1">Description</label>
              <input name="description" className={inputClass} placeholder="Optional" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={pending} className="bg-stone-900 hover:bg-stone-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
              Add seva
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
