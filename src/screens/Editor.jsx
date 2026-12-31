import { useEffect, useRef, useState } from 'react'
import { updateNote, removeNote } from '../services/notes'

export default function Editor({ note, onClose }) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [error, setError] = useState('')
  // useRef: remembers the last saved values without re-rendering
  const saved = useRef({ title: note.title, body: note.body })

  async function save(changes) {
    await updateNote(note.id, changes)
    saved.current = changes
    setError('')
  }

  const changed = () => title !== saved.current.title || body !== saved.current.body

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
        await removeNote(note.id)
      } else {
        // Empty title: copy the first 20 characters of the body
        const finalTitle = title.trim() || body.trim().slice(0, 20)
        if (changed() || finalTitle !== title) await save({ title: finalTitle, body })
      }
      onClose()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <button onClick={close}>← Back</button>
      <p>{error}</p>
      <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
      <textarea placeholder="Type or paste here..." rows="18" value={body}
        onChange={e => setBody(e.target.value)} />
    </>
  )
}