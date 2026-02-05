import { Link, useNavigate } from 'react-router-dom'
import { isAuthenticated, clearTokens } from '../utils/auth'

export default function Navbar() {
  const navigate = useNavigate()
  const authenticated = isAuthenticated()

  const handleLogout = () => {
    clearTokens()
    navigate('/')
    window.location.reload()
  }

  return (
    <nav className="bg-slate-800 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <Link to="/" className="font-semibold text-lg">
          News Aggregator
        </Link>
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:text-slate-200">Home</Link>
          <Link to="/dashboard" className="hover:text-slate-200">Dashboard</Link>
          <Link to="/weekly-summary" className="hover:text-slate-200">Weekly Summary</Link>
          {authenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded bg-slate-600 hover:bg-slate-500"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="px-3 py-1.5 rounded bg-slate-600 hover:bg-slate-500">Login</Link>
              <Link to="/register" className="px-3 py-1.5 rounded bg-slate-600 hover:bg-slate-500">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
