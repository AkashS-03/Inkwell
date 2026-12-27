import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Feather, LogOut, Menu, PenSquare, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  }

  function navLinkClass({ isActive }: { isActive: boolean }) {
    return `text-sm font-medium transition-colors ${
      isActive ? 'text-indigo-600' : 'text-stone-600 hover:text-stone-900'
    }`;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-stone-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Feather className="h-4 w-4" />
          </span>
          <span className="font-serif text-xl">Inkwell</span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink
            to="/create"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 text-sm font-medium transition-colors ${
                isActive ? 'text-indigo-600' : 'text-stone-600 hover:text-stone-900'
              }`
            }
          >
            <PenSquare className="h-4 w-4" />
            Create Post
          </NavLink>

          <div className="h-4 w-px bg-stone-200" />

          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-stone-600">
                Hi, <span className="font-medium text-stone-900">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-300 hover:bg-stone-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-stone-600 hover:bg-stone-100 md:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Home
            </NavLink>
            <NavLink
              to="/create"
              onClick={() => setMobileMenuOpen(false)}
              className={navLinkClass}
            >
              Create Post
            </NavLink>
            <div className="my-1 border-t border-stone-100" />
            {user ? (
              <>
                <span className="text-sm text-stone-500">
                  Signed in as <strong className="text-stone-800">{user.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg border border-stone-200 px-3.5 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

