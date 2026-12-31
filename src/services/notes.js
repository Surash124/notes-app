// Service layer: all database access for notes lives here,
// so UI components never query Supabase directly.
import { supabase } from '../lib/supabase'

// Returns all non-deleted notes: pinned first, then most recently updated.
// Row Level Security (RLS) limits the rows to the logged-in user.
export async function getNotes() {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .is('deleted_at', null)                        // exclude soft-deleted rows
    .order('is_pinned', { ascending: false })      // primary sort key
    .order('updated_at', { ascending: false })     // secondary sort key
  if (error) throw error                           // let the caller handle it
  return data
}

// Inserts one note. id, user_id and timestamps use database defaults.
export async function createNote(title, body) {
  // Fallback title: first 20 characters of the body
  const finalTitle = title.trim() || body.trim().slice(0, 20)
  const { error } = await supabase
    .from('notes')
    .insert({ title: finalTitle, body })
  if (error) throw error
}

// Creates an empty note and returns the new row, so the editor can open it
export async function newNote() {
  const { data, error } = await supabase.from('notes').insert({}).select().single()
  if (error) throw error
  return data
}

export async function updateNote(id, changes) {
  const { error } = await supabase
    .from('notes')
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq('id', id)                     // only this row
  if (error) throw error
}

// Permanent delete, used only to discard a blank note
export async function removeNote(id) {
  const { error } = await supabase.from('notes').delete().eq('id', id)
  if (error) throw error
}