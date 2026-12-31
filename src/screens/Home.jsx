import { useEffect, useState } from 'react'
import { getNotes, newNote } from '../services/notes'
import Editor from './Editor'

export default function Home() {
  const [notes, setNotes] = useState([])
  const [openNote, setOpenNote] = useState(null)   // null = show the list
  const [error, setError] = useState('')

  const load = () => getNotes().then(setNotes).catch(e => setError(e.message))

  useEffect(() => { load() }, [])

  async function add() {
    try {
      setOpenNote(await newNote())
    } catch (e) {
      setError(e.message)
    }
  }

  // Conditional rendering: the editor replaces the list
  if (openNote) {
    return <Editor note={openNote} onClose={() => { setOpenNote(null); load() }} />
  }

  return (
    <>
      <h1>All</h1>
      <button onClick={add}>+ New note</button>
      <p>{error}</p>
      {notes.map(note => (
        <article key={note.id} onClick={() => setOpenNote(note)}>
          <h2>{note.is_pinned && '📌 '}{note.title || 'Untitled'}</h2>
          <p>{new Date(note.updated_at).toLocaleDateString()} · {note.body.slice(0, 50)}</p>
        </article>
      ))}
    </>
  )
}