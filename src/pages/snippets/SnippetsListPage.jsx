import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Code2, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { snippetService } from '../../services/snippetService';
import { favoriteService } from '../../services/favoriteService';
import { categoryService } from '../../services/categoryService';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { CardSkeleton } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/format';

export function SnippetsListPage() {
  const toast = useToast();
  const [snippets, setSnippets] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favoriteBusyId, setFavoriteBusyId] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [snippetsData, favoritesData, categoriesData] = await Promise.all([
        snippetService.getMySnippets(),
        favoriteService.getMyFavorites(),
        categoryService.getMyCategories(),
      ]);
      setSnippets(snippetsData);
      setFavorites(favoritesData);
      setCategories(categoriesData);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your snippets.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const favoriteIdSet = useMemo(
    () => new Set(favorites.map((item) => item.id)),
    [favorites]
  );

  const displayedSnippets = useMemo(() => {
    const filtered = categoryFilter
      ? snippets.filter((s) => s.categoryId === categoryFilter)
      : snippets;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      if (sortBy === 'createdAt') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      return (
        new Date(b.updatedAt || b.createdAt || 0) -
        new Date(a.updatedAt || a.createdAt || 0)
      );
    });
  }, [snippets, categoryFilter, sortBy]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            All Snippets
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {loading
              ? 'Loading your library...'
              : `${displayedSnippets.length} ${
                  displayedSnippets.length === 1 ? 'snippet' : 'snippets'
                } in your workspace`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/search"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs hover:border-[#0D9488]/40 hover:text-[#0F766E]"
          >
            <Search className="h-4 w-4" />
            Advanced Search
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

      {/* Filters bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <SlidersHorizontal className="h-4 w-4 text-[#0D9488]" />
          Filter &amp; Sort
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort snippets"
            className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="updatedAt">Recently updated</option>
            <option value="createdAt">Recently created</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <CardSkeleton count={6} />
      ) : displayedSnippets.length === 0 ? (
        <EmptyState
          icon={Code2}
          title={categoryFilter ? 'No snippets in this category' : 'No snippets yet'}
          description={
            categoryFilter
              ? 'Try selecting another category or create a new snippet here.'
              : 'Create your first code snippet to save, organize, and reuse it later.'
          }
          action={
            categoryFilter ? (
              <button
                type="button"
                onClick={() => setCategoryFilter('')}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Show all snippets
              </button>
            ) : (
              <Link
                to="/snippets/new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
              >
                <Plus className="h-4 w-4" />
                New Snippet
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedSnippets.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorited={favoriteIdSet.has(snippet.id)}
              onToggleFavorite={handleToggleFavorite}
              favoriteBusy={favoriteBusyId === snippet.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
