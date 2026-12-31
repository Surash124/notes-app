import { useEffect, useRef, useState } from 'react'
import { updateNote, removeNote } from '../services/notes'

export default function Editor({ note, onClose }) {
  // State (hooks) must be declared at the top level
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [isPinned, setIsPinned] = useState(note.is_pinned)
  const [error, setError] = useState('')
  // useRef: remembers the last saved values without re-rendering
  const saved = useRef({ title: note.title, body: note.body })

  // Empty title: copy the first 20 characters of the body
  const finalTitle = () => title.trim() || body.trim().slice(0, 20)
  const changed = () => title !== saved.current.title || body !== saved.current.body

  async function save(changes) {
    await updateNote(note.id, changes)
    saved.current = changes
    setError('')
  }

  // Debounce: save 500 ms after the last keystroke
  useEffect(() => {
    if (!changed()) return
    const timer = setTimeout(() => {
      save({ title, body }).catch(e => setError(e.message))
    }, 500)
    return () => clearTimeout(timer)    // a new keystroke cancels the old timer
  }, [title, body])

  async function close() {
    try {
      if (!title.trim() && !body.trim()) {
        await removeNote(note.id)       // discard a blank note
      } else if (changed() || finalTitle() !== title) {
        await save({ title: finalTitle(), body })
      }
      onClose()
    } catch (e) {
      setError(e.message)
    }
  }

  async function togglePin() {
    try {
      await updateNote(note.id, { is_pinned: !isPinned })
      setIsPinned(!isPinned)
    } catch (e) {
      setError(e.message)
    }
  }

  // Soft delete: set deleted_at, so the note can be restored later
  async function deleteNote() {
    if (!window.confirm('Move this note to Recently Deleted?')) return
    try {
      await updateNote(note.id, {
        title: finalTitle(), body, deleted_at: new Date().toISOString()
      })
      onClose()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <button onClick={close}>← Back</button>
      <button onClick={togglePin}>{isPinned ? 'Unpin' : 'Pin'}</button>
      <button onClick={deleteNote}>Delete</button>
      <p>{error}</p>
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <textarea placeholder="Type or paste here..." rows="18" value={body}
        onChange={e => setBody(e.target.value)} />
    </>
  )
}