import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { shareService } from '../../services/shareService';
import { SnippetCard } from '../../components/snippets/SnippetCard';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { CardSkeleton } from '../../components/common/LoadingState';
import { getErrorMessage } from '../../utils/format';

export function SharedWithMePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReceived = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await shareService.getReceivedShares();
      setItems(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load shared snippets.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReceived();
  }, [loadReceived]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Shared with Me
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Snippets other STASH users have shared with you. Access permissions are enforced by the backend.
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadReceived} />}

      {loading ? (
        <CardSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No snippets shared with you yet"
          description="When another registered developer shares a snippet with your email address, it will appear here with VIEW or EDIT access."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <SnippetCard
              key={item.snippet.id}
              snippet={item.snippet}
              linkTo={`/shared/snippets/${item.snippet.id}`}
              permission={item.permission}
              ownerEmail={item.ownerEmail}
            />
          ))}
        </div>
      )}
    </div>
  );
}
