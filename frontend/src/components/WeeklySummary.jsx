import { useState, useEffect } from 'react'
import api from '../services/api'

export default function WeeklySummary() {
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const loadSummary = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    else setLoading(true)

    setError('')

    try {
      const res = await api.get('/weekly-summary/')
      setSummary(res.data?.summary || '')
    } catch (err) {
      setError(
        err.response?.data?.error || 'Failed to load weekly summary.'
      )
      setSummary('')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadSummary()
  }, [])

  if (loading && !refreshing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-slate-600">
        Generating weekly summary, please wait…
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-slate-800">
          Weekly Summary
        </h1>
        <button
          type="button"
          onClick={() => loadSummary(true)}
          disabled={refreshing}
          className="px-4 py-2 rounded bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {refreshing ? 'Generating...' : 'Refresh'}
        </button>
      </div>

      {/* Inline refreshing message */}
      {refreshing && (
        <p className="mb-4 text-sm text-slate-500 italic animate-pulse">
          Refreshing weekly summary, this may take a few seconds…
        </p>
      )}

      {error && (
        <div className="mb-4 p-3 rounded bg-red-100 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg border border-slate-200 p-6">
        {summary ? (
          <div className="text-slate-700 whitespace-pre-wrap">
            {summary}
          </div>
        ) : !error ? (
          <p className="text-slate-500">
            No summary available. Fetch news and try again.
          </p>
        ) : null}
      </div>
    </div>
  )
}
