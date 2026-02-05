import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

export default function NewsFeed() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetching, setFetching] = useState(false)
  const [message, setMessage] = useState('')

  const loadNews = async () => {
    try {
      const res = await api.get('/news/')
      setPosts(res.data)
    } catch (err) {
      setMessage('Failed to load news.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNews()
  }, [])

  const handleFetchNews = async () => {
    setFetching(true)
    setMessage('')
    try {
      const res = await api.post('/news/fetch/')
      setMessage(
        res.data?.message ||
        `Added ${res.data?.added ?? 0} new articles.`
      )
      await loadNews()
    } catch (err) {
      setMessage(
        err.response?.data?.error || 'Failed to fetch news.'
      )
    } finally {
      setFetching(false)
    }
  }

  const formatDate = (d) => {
    if (!d) return ''
    const date = new Date(d)
    return date.toLocaleDateString()
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-slate-800">News Feed</h1>
        <button
          type="button"
          onClick={handleFetchNews}
          disabled={fetching}
          className="px-4 py-2 rounded bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {fetching ? 'Fetching...' : 'Fetch News'}
        </button>
      </div>

      {/* Inline fetching message */}
      {fetching && (
        <p className="mb-4 text-sm text-slate-500 italic animate-pulse">
          Fetching latest news, this may take a few seconds…
        </p>
      )}

      {message && (
        <div className="mb-4 p-3 rounded bg-slate-200 text-slate-800 text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-slate-600">Loading news…</p>
      ) : posts.length === 0 ? (
        <p className="text-slate-600">
          No articles yet. Click <strong>Fetch News</strong> to load from the API.
        </p>
      ) : (
        <ul className="space-y-4">
          {posts.map((post) => (
            <li key={post.id}>
              <Link
                to={`/post/${post.id}`}
                className="block p-4 rounded-lg border border-slate-200 bg-white hover:border-slate-300 hover:shadow transition"
              >
                <h2 className="font-semibold text-slate-800 mb-1">
                  {post.title}
                </h2>
                <div className="flex gap-4 text-sm text-slate-500">
                  <span>{post.category}</span>
                  <span>{formatDate(post.published_date)}</span>
                  <span>{post.comment_count} comments</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
