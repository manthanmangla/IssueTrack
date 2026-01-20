import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Logo } from './Logo';

const linkBaseClasses =
  'inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/dashboard" className="flex items-center transition-opacity hover:opacity-80">
          <Logo size="md" showText={true} />
        </Link>

        <nav className="flex items-center gap-3">
          {isAuthenticated && (
            <>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `${linkBaseClasses} ${
                    isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                Dashboard
              </NavLink>
              {user?.role !== 'ADMIN' && (
                <NavLink
                  to="/tickets/create"
                  className={({ isActive }) =>
                    `${linkBaseClasses} ${
                      isActive ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
                    }`
                  }
                >
                  New Ticket
                </NavLink>
              )}
              {user?.role === 'ADMIN' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `${linkBaseClasses} ${
                      isActive ? 'bg-blue-600 text-white' : 'text-blue-700 hover:bg-blue-50'
                    }`
                  }
                >
                  Admin Panel
                </NavLink>
              )}
            </>
          )}

          {!isAuthenticated && (
            <>
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `${linkBaseClasses} ${
                    isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) =>
                  `${linkBaseClasses} ${
                    isActive ? 'bg-emerald-600 text-white' : 'text-emerald-700 hover:bg-emerald-50'
                  }`
                }
              >
                Register
              </NavLink>
            </>
          )}

          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">
                {user?.email} ({user?.role})
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};


