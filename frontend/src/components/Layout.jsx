import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Ticket, LogOut, User, Zap } from 'lucide-react'
import useAuthStore from '../store/useAuthStore'

function BrandMark() {
  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-gradient shadow-soft">
        <Ticket className="h-5 w-5 text-white" />
        <span className="absolute -right-1 -top-1 inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-400">
          <Zap className="h-2.5 w-2.5 text-amber-900" />
        </span>
      </span>
      <span className="text-xl font-extrabold tracking-tight text-slate-900">
        Flash<span className="gradient-text">Seats</span>
      </span>
    </Link>
  )
}

function Layout() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navLink = (to, label) => {
    const active = location.pathname === to || location.pathname.startsWith(to + '/')
    return (
      <Link
        to={to}
        className={`text-sm font-medium transition-colors ${
          active ? 'text-primary-700' : 'text-slate-600 hover:text-primary-700'
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/70">
        <div className="container-page">
          <div className="flex justify-between items-center h-16">
            <BrandMark />

            <nav className="hidden md:flex items-center gap-8">
              {navLink('/events', 'Events')}
              {isAuthenticated && (
                <>
                  {navLink('/my-bookings', 'My Bookings')}
                  {navLink('/admin', 'Admin')}
                </>
              )}
            </nav>

            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-gradient text-white">
                      <User className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-medium max-w-[10rem] truncate">{user?.name || user?.email}</span>
                  </div>
                  <button onClick={handleLogout} className="btn btn-secondary py-2 px-3.5">
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn btn-ghost py-2">Login</Link>
                  <Link to="/signup" className="btn btn-gradient py-2">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-slate-900 text-slate-300">
        <div className="container-page py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gradient">
                  <Ticket className="h-4 w-4 text-white" />
                </span>
                <span className="font-bold text-white">FlashSeats</span>
              </div>
              <p className="text-sm text-slate-400 max-w-xs">
                A high-demand ticket sales platform engineered to stay fair, fast and
                oversell-proof under flash-sale load.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/events" className="hover:text-white transition-colors">Browse Events</Link></li>
                <li><Link to="/my-bookings" className="hover:text-white transition-colors">My Bookings</Link></li>
                <li><Link to="/admin" className="hover:text-white transition-colors">Admin Panel</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-4">Platform Services</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Auth · 8081</li>
                <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Inventory · 8082</li>
                <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Waiting Room · 8083</li>
                <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Booking · 8084 · Payment · 8085</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
            <p>© {new Date().getFullYear()} FlashSeats · High-Demand Ticket Sales Platform · University of Limerick</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Layout
