import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Code2,
  FolderKanban,
  Tags,
  Star,
  Search,
  Users,
  Send,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  ChevronDown,
  User,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { InstallAppButton, PWABanners } from '../common/PWABanners';
import { useAuth } from '../../context/AuthContext';
import { getInitials } from '../../utils/format';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/snippets', label: 'All Snippets', icon: Code2 },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/categories', label: 'Categories', icon: FolderKanban },
  { to: '/tags', label: 'Tags', icon: Tags },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/shared/received', label: 'Shared with Me', icon: Users },
  { to: '/shared/sent', label: 'Shared by Me', icon: Send },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
    navigate('/login', { replace: true });
  };

  const handleQuickSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = quickSearch.trim();
    if (trimmed) {
      navigate(`/search?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
    setSidebarOpen(false);
  };

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.email ||
    'Developer';
  const initials = getInitials(user?.firstName, user?.lastName, user?.email);

  const renderNavLinks = (onNavigate) => (
    <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-[#CCFBF1]/70 text-[#0F766E]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#0D9488]' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <PWABanners />

      <div className="flex flex-1 min-w-0">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
          <div className="flex h-16 items-center border-b border-slate-100 px-5">
            <Link to="/dashboard" className="focus:outline-none">
              <BrandLogo size="md" />
            </Link>
          </div>

          <div className="px-3 pt-4">
            <Link
              to="/snippets/new"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-3 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
            >
              <Plus className="h-4 w-4" />
              New Snippet
            </Link>
          </div>

          {renderNavLinks()}

          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-3 rounded-lg px-2 py-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  {fullName}
                </p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </aside>

        {/* Mobile sidebar drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
                <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
                  <BrandLogo size="md" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="px-3 pt-4">
                <Link
                  to="/snippets/new"
                  onClick={() => setSidebarOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
                >
                  <Plus className="h-4 w-4" />
                  New Snippet
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto">
                {renderNavLinks(() => setSidebarOpen(false))}
              </div>

              <div className="border-t border-slate-100 p-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main area */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top navigation bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link to="/dashboard" className="lg:hidden">
                <BrandLogo size="sm" />
              </Link>

              <form
                onSubmit={handleQuickSearchSubmit}
                className="hidden sm:flex sm:w-full sm:max-w-md items-center relative"
              >
                <Search className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Search snippets by title, notes, or code..."
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 transition-colors focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
                />
              </form>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <InstallAppButton compact className="sm:hidden" />
              <InstallAppButton className="hidden sm:inline-flex" />

              <Link
                to="/search"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 sm:hidden"
                aria-label="Search snippets"
              >
                <Search className="h-5 w-5" />
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((open) => !open)}
                  className="flex items-center gap-2 rounded-lg border border-transparent p-1.5 pr-2 transition-colors hover:border-slate-200 hover:bg-slate-50"
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#CCFBF1] text-xs font-bold text-[#0F766E]">
                    {initials}
                  </span>
                  <span className="hidden max-w-[140px] truncate text-sm font-medium text-[#0F172A] md:block">
                    {user?.firstName || fullName}
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
                </button>

                {profileMenuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10"
                    role="menu"
                  >
                    <div className="border-b border-slate-100 px-3 py-2.5">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {fullName}
                      </p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                      {user?.role && (
                        <span className="mt-1.5 inline-block rounded-full bg-[#CCFBF1] px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#0F766E] uppercase">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <div className="pt-1">
                      <Link
                        to="/settings"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                        role="menuitem"
                      >
                        <User className="h-4 w-4 text-slate-400" />
                        Profile &amp; Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                        role="menuitem"
                      >
                        <LogOut className="h-4 w-4" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page content */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
