import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import NewsFeed from './components/NewsFeed'
import NewsPostDetail from './components/NewsPostDetail'
import Dashboard from './components/Dashboard'
import WeeklySummary from './components/WeeklySummary'
import Login from './components/Login'
import Register from './components/Register'
import { isAuthenticated } from './utils/auth'

function PrivateRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="min-h-screen bg-slate-50">
        <Routes>
          <Route path="/" element={<NewsFeed />} />
          <Route path="/post/:id" element={<NewsPostDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/weekly-summary" element={<WeeklySummary />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
