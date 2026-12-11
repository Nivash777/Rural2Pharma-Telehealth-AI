import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'Doctor' ? '/doctor/dashboard' : '/patient/dashboard';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Logo />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
          <a href="/#home" className="hover:text-emerald-600 transition-colors">
            Home
          </a>
          <a href="/#about" className="hover:text-emerald-600 transition-colors">
            About
          </a>
          <a href="/#services" className="hover:text-emerald-600 transition-colors">
            Services
          </a>
          <a href="/#doctors" className="hover:text-emerald-600 transition-colors">
            Find Doctors
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <button
              onClick={() => navigate(dashboardPath)}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              Go to Dashboard
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-navy-900 hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register/patient"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <a
            href="/#home"
            onClick={() => setOpen(false)}
            className="block text-sm font-medium text-slate-700"
          >
            Home
          </a>
          <a
            href="/#about"
            onClick={() => setOpen(false)}
            className="block text-sm font-medium text-slate-700"
          >
            About
          </a>
          <a
            href="/#services"
            onClick={() => setOpen(false)}
            className="block text-sm font-medium text-slate-700"
          >
            Services
          </a>
          <a
            href="/#doctors"
            onClick={() => setOpen(false)}
            className="block text-sm font-medium text-slate-700"
          >
            Find Doctors
          </a>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <Link
                to={dashboardPath}
                onClick={() => setOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-navy-900"
                >
                  Login
                </Link>
                <Link
                  to="/register/patient"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
