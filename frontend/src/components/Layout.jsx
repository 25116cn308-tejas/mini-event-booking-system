import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

export default function Layout({ children }) {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children || <Outlet />}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-slate-700">
            EventSphere &mdash; Mini Event Booking System
          </p>
          <div className="flex items-center gap-5">
            <Link to="/" className="transition-colors hover:text-indigo-600">
              Browse Events
            </Link>
            {isAuthenticated ? (
              <Link to="/my-bookings" className="transition-colors hover:text-indigo-600">
                My Bookings
              </Link>
            ) : (
              <Link to="/login" className="transition-colors hover:text-indigo-600">
                Login
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="transition-colors hover:text-indigo-600">
                Admin
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
