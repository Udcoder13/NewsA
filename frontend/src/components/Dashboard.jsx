import { useState, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
} from 'chart.js'
import { Bar, Pie, Line } from 'react-chartjs-2'
import api from '../services/api'

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler,
)

const CATEGORY_LABELS = {
  technology: 'Technology',
  business: 'Business',
  science: 'Science',
  health: 'Health',
  sports: 'Sports',
  entertainment: 'Entertainment',
  general: 'General',
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats/').then((res) => {
      setStats(res.data)
    }).catch(() => {
      setStats({ total_news: 0, total_comments: 0, engagement_rate: 0, articles_by_category: [], comments_trend: [] })
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Loading...</div>
  if (!stats) return <div className="max-w-6xl mx-auto px-4 py-8 text-slate-600">Failed to load stats.</div>

  const { total_news, total_comments, engagement_rate, articles_by_category, comments_trend } = stats

  const barData = {
    labels: (articles_by_category || []).map((c) => CATEGORY_LABELS[c.category] || c.category),
    datasets: [
      {
        label: 'Articles',
        data: (articles_by_category || []).map((c) => c.count),
        backgroundColor: 'rgba(51, 65, 85, 0.7)',
      },
    ],
  }

  const pieData = {
    labels: (articles_by_category || []).map((c) => CATEGORY_LABELS[c.category] || c.category),
    datasets: [
      {
        data: (articles_by_category || []).map((c) => c.count),
        backgroundColor: [
          '#475569',
          '#64748b',
          '#94a3b8',
          '#cbd5e1',
          '#e2e8f0',
          '#f1f5f9',
          '#0f172a',
        ],
      },
    ],
  }

  const lineData = {
    labels: (comments_trend || []).map((t) => {
      const d = t.date
      return d ? new Date(d).toLocaleDateString() : ''
    }),
    datasets: [
      {
        label: 'Comments',
        data: (comments_trend || []).map((t) => t.count),
        borderColor: 'rgb(51, 65, 85)',
        backgroundColor: 'rgba(51, 65, 85, 0.1)',
        fill: true,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="p-4 rounded-lg border border-slate-200 bg-white">
          <div className="text-sm text-slate-500">Total News</div>
          <div className="text-2xl font-bold text-slate-800">{total_news}</div>
        </div>
        <div className="p-4 rounded-lg border border-slate-200 bg-white">
          <div className="text-sm text-slate-500">Total Comments</div>
          <div className="text-2xl font-bold text-slate-800">{total_comments}</div>
        </div>
        <div className="p-4 rounded-lg border border-slate-200 bg-white">
          <div className="text-sm text-slate-500">Engagement Rate</div>
          <div className="text-2xl font-bold text-slate-800">{engagement_rate}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-800 mb-4">Articles by Category</h2>
          <div className="h-64">
            {(articles_by_category || []).length > 0 ? (
              <Bar data={barData} options={chartOptions} />
            ) : (
              <p className="text-slate-500">No data yet.</p>
            )}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <h2 className="font-semibold text-slate-800 mb-4">Articles by Category (Pie)</h2>
          <div className="h-64">
            {(articles_by_category || []).length > 0 ? (
              <Pie data={pieData} options={chartOptions} />
            ) : (
              <p className="text-slate-500">No data yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 p-4">
        <h2 className="font-semibold text-slate-800 mb-4">Comments Over Time</h2>
        <div className="h-64">
          {(comments_trend || []).length > 0 ? (
            <Line data={lineData} options={chartOptions} />
          ) : (
            <p className="text-slate-500">No comments yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
