import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import NoteCard from './NoteCard.jsx'

const API_URL = import.meta.env.VITE_API_URL

function Notes() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(() => {
    const savedDraft = localStorage.getItem('draft')
    return savedDraft ? JSON.parse(savedDraft) : { title: '', body: '' }
  })
  const [search, setSearch] = useState('')
  const titleRef = useRef(null)

  useEffect(() => {
    async function loadNotes() {
      try {
        const res = await fetch(API_URL + '/notes')
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data = await res.json()
        setNotes(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadNotes()
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      localStorage.setItem('draft', JSON.stringify(form))
    }, 1000)

    return () => clearTimeout(id)
  }, [form])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const title = form.title.trim()
    const body = form.body.trim()
    if (!title) return

    try {
      const res = await fetch(API_URL + '/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, body }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const created = await res.json()

      setNotes([...notes, created])
      setForm({ title: '', body: '' })
      titleRef.current.focus()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = useCallback(async (id) => {
    try {
      const res = await fetch(`${API_URL}/notes/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setNotes((prev) => prev.filter((note) => note.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  const visibleNotes = useMemo(() => {
    return notes.filter((note) =>
      note.title.toLowerCase().includes(search.toLowerCase())
    )
  }, [notes, search])

  return (
    <div className="flex min-h-screen">
      <aside className="w-80 border-r border-[#e6e6e6] bg-white p-8">
        <h1 className="mb-8 text-[44px] font-extralight text-[#b83f45]">
          notes
        </h1>

        <div className="mb-6">
          <p className="mb-2 text-[13px] font-normal tracking-wide text-[#949494]">
            SEARCH
          </p>
          <input
            type="text"
            placeholder="Search by title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-[#e6e6e6] px-3 py-2 text-[15px] outline-none focus:border-[#b83f45]"
          />
        </div>

        <form onSubmit={handleSubmit}>
          <p className="mb-2 text-[13px] font-normal tracking-wide text-[#949494]">
            NEW NOTE
          </p>
          <input
            ref={titleRef}
            type="text"
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={handleChange}
            className="mb-3 w-full border border-[#e6e6e6] px-3 py-2 text-[15px] outline-none focus:border-[#b83f45]"
          />
          <textarea
            name="body"
            placeholder="Write your note"
            rows="4"
            value={form.body}
            onChange={handleChange}
            className="mb-3 w-full border border-[#e6e6e6] px-3 py-2 text-[15px] outline-none focus:border-[#b83f45]"
          />
          <button
            type="submit"
            className="w-full cursor-pointer bg-[#b83f45] py-2.5 text-[15px] font-normal text-white hover:bg-[#a3353b]"
          >
            Add note
          </button>
        </form>
      </aside>

      <main className="flex-1 p-10">
        <h2 className="mb-6 text-[22px] font-normal text-[#4d4d4d]">
          All notes
        </h2>
        {loading && <p className="mb-4 text-[#949494]">Loading notes...</p>}
        {error && <p className="mb-4 text-[#b83f45]">Error: {error}</p>}
        <ul className="grid grid-cols-3 items-start gap-6">
          {visibleNotes.map((note) => (
            <li
              key={note.id}
              className="relative min-h-32 bg-white px-6 py-5 shadow-[0_2px_4px_0_rgba(0,0,0,0.1)]"
            >
              <NoteCard
                id={note.id}
                title={note.title}
                body={note.body}
                onDelete={handleDelete}
              />
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}

export default Notes