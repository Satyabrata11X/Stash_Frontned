import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Code2 } from 'lucide-react';
import { favoriteService } from '../../services/favoriteService';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { CardSkeleton } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/format';

export function FavoritesPage() {
  const toast = useToast();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await favoriteService.getMyFavorites();
      setFavorites(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load your favorites.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const handleRemoveFavorite = async (snippet) => {
    setBusyId(snippet.id);
    try {
      await favoriteService.removeFavorite(snippet.id);
      setFavorites((prev) => prev.filter((item) => item.id !== snippet.id));
      toast.success(`Removed "${snippet.title}" from favorites.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not remove favorite.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Favorites</h1>
        <p className="mt-1 text-sm text-slate-600">
          {loading
            ? 'Loading starred snippets...'
            : `${favorites.length} favorited ${favorites.length === 1 ? 'snippet' : 'snippets'}`}
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadFavorites} />}

      {loading ? (
        <CardSkeleton count={3} />
      ) : favorites.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No favorite snippets yet"
          description="Star your most-used snippets from the dashboard, snippets list, or snippet detail view to keep them right here."
          action={
            <Link
              to="/snippets"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
            >
              <Code2 className="h-4 w-4" />
              Browse snippets
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((snippet) => (
            <SnippetCard
              key={snippet.id}
              snippet={snippet}
              isFavorited
              onToggleFavorite={handleRemoveFavorite}
              favoriteBusy={busyId === snippet.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
