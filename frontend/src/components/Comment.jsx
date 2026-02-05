import { useState } from 'react'
import api from '../services/api'

export default function Comment({ comment, currentUserId, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(comment.text)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isOwner =
    currentUserId != null &&
    Number(comment.user) === Number(currentUserId)

  const formatDate = (d) => {
    if (!d) return ''
    return new Date(d).toLocaleString()
  }

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (text.trim() === comment.text) {
      setEditing(false)
      setError('')
      return
    }

    setLoading(true)
    setError('')

    try {
      await api.put(`/comments/${comment.id}/`, {
        text: text.trim(),
        news_post: comment.news_post, // REQUIRED for PUT
      })

      onUpdated?.()
      setEditing(false)
    } catch (err) {
      setError('Failed to update comment.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this comment?')) return

    setLoading(true)
    setError('')

    try {
      await api.delete(`/comments/${comment.id}/`)
      onDeleted?.()
    } catch (err) {
      setError('Failed to delete comment.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="border-b border-slate-200 py-3">
      <div className="flex justify-between items-start">
        <div className="text-sm text-slate-600">
          <span className="font-medium text-slate-800">
            {comment.user_username}
          </span>
          <span className="ml-2 text-slate-500">
            {formatDate(comment.created_at)}
          </span>
        </div>

        {isOwner && !editing && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setEditing(true)
                setError('')
              }}
              className="text-sm text-slate-600 hover:text-slate-800"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-2 p-2 rounded bg-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleUpdate} className="mt-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full border border-slate-300 rounded px-3 py-2 text-sm"
            rows={2}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1 rounded bg-slate-700 text-white text-sm"
            >
              {loading ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setText(comment.text)
                setError('')
              }}
              className="px-3 py-1 rounded border border-slate-300 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-1 text-slate-700">{comment.text}</p>
      )}
    </div>
  )
}
