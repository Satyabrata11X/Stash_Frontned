import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search as SearchIcon,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';
import { snippetService } from '../../services/snippetService';
import { categoryService } from '../../services/categoryService';
import { tagService } from '../../services/tagService';
import { favoriteService } from '../../services/favoriteService';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { CardSkeleton } from '../../components/common/LoadingState';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import { SUPPORTED_LANGUAGES } from '../../utils/languages';
import { getErrorMessage } from '../../utils/format';

export function SearchPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [language, setLanguage] = useState(searchParams.get('language') || '');
  const [categoryId, setCategoryId] = useState(searchParams.get('categoryId') || '');
  const [tagId, setTagId] = useState(searchParams.get('tagId') || '');
  const [visibility, setVisibility] = useState(searchParams.get('visibility') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'updatedAt');
  const [direction, setDirection] = useState(searchParams.get('direction') || 'desc');
  const [page, setPage] = useState(Number(searchParams.get('page') || 0));

  const debouncedKeyword = useDebounce(keyword, 350);

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [favoriteBusyId, setFavoriteBusyId] = useState(null);

  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load filter dropdown options & favorites once
  useEffect(() => {
    Promise.all([
      categoryService.getMyCategories().catch(() => []),
      tagService.getMyTags().catch(() => []),
      favoriteService.getMyFavorites().catch(() => []),
    ]).then(([cats, userTags, favs]) => {
      setCategories(cats);
      setTags(userTags);
      setFavorites(favs);
    });
  }, []);

  // Sync URL query params into state if user navigates via quick-search in top bar
  useEffect(() => {
    const urlKeyword = searchParams.get('keyword') || '';
    const urlCategory = searchParams.get('categoryId') || '';
    const urlTag = searchParams.get('tagId') || '';
    if (urlKeyword !== keyword && document.activeElement?.id !== 'search-keyword-input') {
      setKeyword(urlKeyword);
    }
    if (urlCategory !== categoryId) setCategoryId(urlCategory);
    if (urlTag !== tagId) setTagId(urlTag);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const executeSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await snippetService.searchSnippets({
        keyword: debouncedKeyword,
        language,
        categoryId,
        tagId,
        visibility,
        page,
        size: 12,
        sortBy,
        direction,
      });
      setPageData(response);
    } catch (err) {
      setError(getErrorMessage(err, 'Search failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedKeyword, language, categoryId, tagId, visibility, page, sortBy, direction]);

  useEffect(() => {
    executeSearch();

    const next = new URLSearchParams();
    if (debouncedKeyword.trim()) next.set('keyword', debouncedKeyword.trim());
    if (language) next.set('language', language);
    if (categoryId) next.set('categoryId', categoryId);
    if (tagId) next.set('tagId', tagId);
    if (visibility) next.set('visibility', visibility);
    if (sortBy !== 'updatedAt') next.set('sortBy', sortBy);
    if (direction !== 'desc') next.set('direction', direction);
    if (page > 0) next.set('page', String(page));
    setSearchParams(next, { replace: true });
  }, [
    executeSearch,
    debouncedKeyword,
    language,
    categoryId,
    tagId,
    visibility,
    sortBy,
    direction,
    page,
    setSearchParams,
  ]);

  const favoriteIdSet = useMemo(
    () => new Set(favorites.map((item) => item.id)),
    [favorites]
  );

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

  const hasFilters = Boolean(
    keyword.trim() || language || categoryId || tagId || visibility
  );

  const clearFilters = () => {
    setKeyword('');
    setLanguage('');
    setCategoryId('');
    setTagId('');
    setVisibility('');
    setSortBy('updatedAt');
    setDirection('desc');
    setPage(0);
  };

  const results = pageData?.content || [];
  const totalElements = pageData?.totalElements ?? 0;
  const totalPages = pageData?.totalPages ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Search</h1>
        <p className="mt-1 text-sm text-slate-600">
          Search across snippet titles, descriptions, technical notes, and source code.
        </p>
      </div>

      {/* Filter Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5 space-y-4">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="search-keyword-input"
            type="search"
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(0);
            }}
            placeholder="Search by keyword (title, description, notes, or code)..."
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#0D9488]" />
          Filters &amp; Sorting
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              setPage(0);
            }}
            aria-label="Filter by language"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="">All languages</option>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>

          <select
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(0);
            }}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={tagId}
            onChange={(e) => {
              setTagId(e.target.value);
              setPage(0);
            }}
            aria-label="Filter by tag"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="">All tags</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(0);
            }}
            aria-label="Sort field"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="updatedAt">Sort: Updated</option>
            <option value="createdAt">Sort: Created</option>
            <option value="title">Sort: Title</option>
          </select>

          <select
            value={direction}
            onChange={(e) => {
              setDirection(e.target.value);
              setPage(0);
            }}
            aria-label="Sort direction"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          >
            <option value="desc">Newest / Z–A</option>
            <option value="asc">Oldest / A–Z</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <p className="text-xs font-medium text-slate-600">
            {loading
              ? 'Searching...'
              : `${totalElements} ${totalElements === 1 ? 'result' : 'results'} found`}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#0D9488] hover:bg-[#CCFBF1]/50"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={executeSearch} />}

      {loading ? (
        <CardSkeleton count={6} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title="No matching snippets"
          description="Try broadening your search keyword or clearing one or more active filters."
          action={
            hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Clear all filters
              </button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((snippet) => (
              <SnippetCard
                key={snippet.id}
                snippet={snippet}
                isFavorited={favoriteIdSet.has(snippet.id)}
                onToggleFavorite={handleToggleFavorite}
                favoriteBusy={favoriteBusyId === snippet.id}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
              <p className="text-xs text-slate-600">
                Page <span className="font-semibold">{page + 1}</span> of{' '}
                <span className="font-semibold">{totalPages}</span>
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
