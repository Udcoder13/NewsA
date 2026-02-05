import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import Comment from './Comment'
import { isAuthenticated, getCurrentUserId } from '../utils/auth'

export default function NewsPostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)

  const loadPost = async () => {
    try {
      const res = await api.get(`/news/${id}/`)
      setPost(res.data)
    } catch (err) {
      setPost(null)
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const res = await api.get('/comments/', { params: { news_post: id } })
      setComments(res.data)
    } catch (err) {
      setComments([])
    }
  }

  useEffect(() => {
    loadPost()
    loadComments()
    if (isAuthenticated()) {
      setCurrentUserId(getCurrentUserId())
    }
  }, [id])

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentText.trim() || !isAuthenticated()) return
    setSubmitting(true)
    try {
      await api.post('/comments/', { text: commentText.trim(), news_post: parseInt(id, 10) })
      setCommentText('')
      loadComments()
      loadPost()
    } catch (err) {
      // show error
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (d) => {
    if (!d) return ''
    return new Date(d).toLocaleString()
  }

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-8 text-slate-600">Loading...</div>
  if (!post) return <div className="max-w-3xl mx-auto px-4 py-8 text-slate-600">Post not found.</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <article className="bg-white rounded-lg border border-slate-200 p-6 mb-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">{post.title}</h1>
        <div className="text-sm text-slate-500 mb-4">
          {post.category} · {formatDate(post.published_date)}
        </div>
        <div className="text-slate-700 whitespace-pre-wrap">{post.content || 'No content.'}</div>
        {post.source_url && (
          <a
            href={post.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-slate-600 hover:text-slate-800 underline"
          >
            Read original
          </a>
        )}
      </article>

      <section>
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Comments ({comments.length})</h2>
        {isAuthenticated() ? (
          <form onSubmit={handleSubmitComment} className="mb-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="w-full border border-slate-300 rounded px-3 py-2"
              rows={3}
            />
            <button
              type="submit"
              disabled={submitting || !commentText.trim()}
              className="mt-2 px-4 py-2 rounded bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
            >
              Post comment
            </button>
          </form>
        ) : (
          <p className="text-slate-600 mb-4">Log in to comment.</p>
        )}
        <ul className="divide-y divide-slate-200">
          {comments.map((c) => (
            <li key={c.id}>
              <Comment
                comment={c}
                currentUserId={currentUserId}
                onUpdated={loadComments}
                onDeleted={loadComments}
              />
            </li>
          ))}
        </ul>
        {comments.length === 0 && <p className="text-slate-500">No comments yet.</p>}
      </section>
    </div>
  )
}
