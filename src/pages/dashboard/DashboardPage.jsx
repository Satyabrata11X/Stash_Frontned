import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Code2,
  Star,
  FolderKanban,
  Users,
  Plus,
  Search,
  ArrowRight,
  Clock,
  Share2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { snippetService } from '../../services/snippetService';
import { favoriteService } from '../../services/favoriteService';
import { categoryService } from '../../services/categoryService';
import { shareService } from '../../services/shareService';
import { ErrorBanner, EmptyState } from '../../components/common/FeedbackStates';
import { CardSkeleton, StatSkeleton } from '../../components/common/LoadingState';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { useToast } from '../../context/ToastContext';
import { formatRelativeTime, getErrorMessage } from '../../utils/format';

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [snippets, setSnippets] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [categories, setCategories] = useState([]);
  const [receivedShares, setReceivedShares] = useState([]);
  const [sentShares, setSentShares] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchText, setSearchText] = useState('');
  const [favoriteBusyId, setFavoriteBusyId] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [snippetsData, favoritesData, categoriesData, receivedData, sentData] =
        await Promise.all([
          snippetService.getMySnippets(),
          favoriteService.getMyFavorites(),
          categoryService.getMyCategories(),
          shareService.getReceivedShares(),
          shareService.getSentShares(),
        ]);
      setSnippets(snippetsData);
      setFavorites(favoritesData);
      setCategories(categoriesData);
      setReceivedShares(receivedData);
      setSentShares(sentData);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const favoriteIdSet = useMemo(
    () => new Set(favorites.map((item) => item.id)),
    [favorites]
  );

  const recentlyCreated = useMemo(() => {
    return [...snippets]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 3);
  }, [snippets]);

  const recentlyUpdated = useMemo(() => {
    return [...snippets]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      )
      .slice(0, 4);
  }, [snippets]);

  const categoryCounts = useMemo(() => {
    const map = new Map();
    for (const s of snippets) {
      if (s.categoryId) {
        map.set(s.categoryId, (map.get(s.categoryId) || 0) + 1);
      }
    }
    return map;
  }, [snippets]);

  const handleToggleFavorite = async (snippet) => {
    setFavoriteBusyId(snippet.id);
    const isFav = favoriteIdSet.has(snippet.id);
    try {
      if (isFav) {
        await favoriteService.removeFavorite(snippet.id);
        setFavorites((prev) => prev.filter((item) => item.id !== snippet.id));
        toast.success('Removed from favorites.');
      } else {
        await favoriteService.addFavorite(snippet.id);
        setFavorites((prev) => [snippet, ...prev]);
        toast.success('Added to favorites.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorite status.'));
    } finally {
      setFavoriteBusyId(null);
    }
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `/search?keyword=${encodeURIComponent(q)}` : '/search');
  };

  const greetingName = user?.firstName || 'Developer';

  const stats = [
    {
      label: 'Total Snippets',
      value: snippets.length,
      icon: Code2,
      to: '/snippets',
      hint: 'In your library',
    },
    {
      label: 'Favorites',
      value: favorites.length,
      icon: Star,
      to: '/favorites',
      hint: 'Starred for quick access',
    },
    {
      label: 'Categories',
      value: categories.length,
      icon: FolderKanban,
      to: '/categories',
      hint: 'Active collections',
    },
    {
      label: 'Shared Activity',
      value: receivedShares.length + sentShares.length,
      icon: Users,
      to: '/shared/received',
      hint: `${receivedShares.length} received · ${sentShares.length} sent`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Welcome back, {greetingName}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Save, organize, search, and reuse your engineering knowledge.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/search"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-[#0D9488]/40 hover:text-[#0F766E]"
          >
            <Search className="h-4 w-4" />
            Search
          </Link>
          <Link
            to="/snippets/new"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
          >
            <Plus className="h-4 w-4" />
            New Snippet
          </Link>
        </div>
      </div>

      {/* Quick Search Bar */}
      <form
        onSubmit={handleQuickSearch}
        className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Quick search across titles, descriptions, notes, and code..."
            className="w-full rounded-lg border border-transparent bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
        >
          Search Library
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      {/* Summary Stats */}
      {loading ? (
        <StatSkeleton count={4} />
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, to, hint }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#5EEAD4] hover:shadow-md hover:shadow-teal-950/5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-600">{label}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#CCFBF1]/70 text-[#0D9488] transition-colors group-hover:bg-[#0D9488] group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-[#0F172A]">
                {value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{hint}</p>
            </Link>
          ))}
        </section>
      )}

      {/* Recently Created Snippets */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#0F172A]">
              Recently created
            </h2>
            <p className="text-xs text-slate-500">Latest additions to your STASH library</p>
          </div>
          {snippets.length > 0 && (
            <Link
              to="/snippets"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
            >
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : snippets.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="Your snippet library is empty"
            description="Save your first code snippet, SQL query, CLI command, or debugging note to start building a searchable engineering workspace."
            action={
              <Link
                to="/snippets/new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
              >
                <Plus className="h-4 w-4" />
                Create your first snippet
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyCreated.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                isFavorited={favoriteIdSet.has(snippet.id)}
                onToggleFavorite={handleToggleFavorite}
                favoriteBusy={favoriteBusyId === snippet.id}
                compact
              />
            ))}
          </div>
        )}
      </section>

      {/* Secondary Grid: Updated + Categories + Shared */}
      {!loading && (
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Recently Updated */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">Recently updated</h3>
              <Clock className="h-4 w-4 text-slate-400" />
            </div>
            {recentlyUpdated.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No updates yet. Create a snippet to see activity here.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentlyUpdated.map((snippet) => (
                  <li key={snippet.id} className="py-3">
                    <Link
                      to={`/snippets/${snippet.id}`}
                      className="flex items-start justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#0D9488]">
                          {snippet.title}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-slate-500">
                          {snippet.language}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-slate-400">
                        {formatRelativeTime(snippet.updatedAt || snippet.createdAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Categories Overview */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">Category overview</h3>
              <Link
                to="/categories"
                className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
              >
                Manage
              </Link>
            </div>
            {categories.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm text-slate-500">No categories created yet.</p>
                <Link
                  to="/categories"
                  className="mt-2 inline-block text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  Create a category &rarr;
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {categories.slice(0, 5).map((cat) => (
                  <li key={cat.id} className="py-3">
                    <Link
                      to={`/search?categoryId=${cat.id}`}
                      className="flex items-center justify-between gap-2 group"
                    >
                      <span className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#0D9488]">
                        {cat.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {categoryCounts.get(cat.id) || 0}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recent Shared Activity */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">Shared activity</h3>
              <Share2 className="h-4 w-4 text-slate-400" />
            </div>
            {receivedShares.length === 0 && sentShares.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                Nothing shared yet. Open any snippet to share it with a teammate.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {receivedShares.slice(0, 2).map((item) => (
                  <li key={`in-${item.snippet.id}`} className="py-3">
                    <Link
                      to={`/shared/snippets/${item.snippet.id}`}
                      className="block group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#0D9488]">
                          {item.snippet.title}
                        </p>
                        <span className="shrink-0 rounded-full bg-[#CCFBF1]/70 px-2 py-0.5 text-[10px] font-semibold text-[#0F766E]">
                          {item.permission}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        From {item.ownerEmail}
                      </p>
                    </Link>
                  </li>
                ))}
                {sentShares.slice(0, 2).map((share) => (
                  <li key={`out-${share.id}`} className="py-3">
                    <Link to="/shared/sent" className="block group">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-[#0F172A] group-hover:text-[#0D9488]">
                          {share.snippetTitle}
                        </p>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          SENT &middot; {share.permission}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        To {share.recipientEmail}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
