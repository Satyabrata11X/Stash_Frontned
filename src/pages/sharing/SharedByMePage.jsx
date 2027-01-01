import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Share2, Trash2, ExternalLink } from 'lucide-react';
import { shareService } from '../../services/shareService';
import { snippetService } from '../../services/snippetService';
import { ShareSnippetModal } from '../../components/sharing/ShareSnippetModal';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { LoadingSpinner } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../utils/format';

export function SharedByMePage() {
  const toast = useToast();
  const [shares, setShares] = useState([]);
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedSnippet, setSelectedSnippet] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sentData, mySnippets] = await Promise.all([
        shareService.getSentShares(),
        snippetService.getMySnippets(),
      ]);
      setShares(sentData);
      setSnippets(mySnippets);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load sent shares.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePermissionChange = async (share, nextPermission) => {
    if (share.permission === nextPermission) return;
    setUpdatingId(share.id);
    try {
      const updated = await shareService.updateSharePermission(share.id, nextPermission);
      setShares((prev) => prev.map((item) => (item.id === share.id ? updated : item)));
      toast.success(`Updated ${share.recipientEmail} to ${nextPermission}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update permission.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await shareService.revokeShare(revokeTarget.id);
      setShares((prev) => prev.filter((item) => item.id !== revokeTarget.id));
      toast.success(`Revoked access for ${revokeTarget.recipientEmail}.`);
      setRevokeTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to revoke share.'));
    } finally {
      setRevoking(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Shared by Me
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage who has VIEW or EDIT access to your snippets and revoke access anytime.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          disabled={snippets.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E] disabled:opacity-50"
        >
          <Share2 className="h-4 w-4" />
          Share a Snippet
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingSpinner label="Loading shared records..." />
      ) : shares.length === 0 ? (
        <EmptyState
          icon={Send}
          title="You haven't shared any snippets yet"
          description="Select one of your snippets and invite a registered STASH user by email with VIEW or EDIT permissions."
          action={
            snippets.length > 0 ? (
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
              >
                <Share2 className="h-4 w-4" />
                Share a Snippet
              </button>
            ) : (
              <Link
                to="/snippets/new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
              >
                Create your first snippet
              </Link>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Snippet</th>
                  <th className="px-5 py-3.5">Recipient</th>
                  <th className="px-5 py-3.5">Permission</th>
                  <th className="px-5 py-3.5">Shared on</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shares.map((share) => (
                  <tr key={share.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/snippets/${share.snippetId}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] hover:text-[#0D9488]"
                      >
                        <span className="max-w-[220px] truncate">{share.snippetTitle}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{share.recipientEmail}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={share.permission}
                        disabled={updatingId === share.id}
                        onChange={(e) => handlePermissionChange(share, e.target.value)}
                        aria-label={`Change permission for ${share.recipientEmail}`}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus:border-[#0D9488] focus:outline-none disabled:opacity-50 ${
                          share.permission === 'EDIT'
                            ? 'border-[#A7F3E9] bg-[#CCFBF1]/60 text-[#0F766E]'
                            : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <option value="VIEW">VIEW</option>
                        <option value="EDIT">EDIT</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDateTime(share.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setRevokeTarget(share)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Revoke
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Snippet selector modal */}
      <Modal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        title="Choose a snippet to share"
        description="Select one of your owned snippets to grant VIEW or EDIT access."
        maxWidth="max-w-md"
      >
        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {snippets.map((snippet) => (
            <button
              key={snippet.id}
              type="button"
              onClick={() => {
                setPickerOpen(false);
                setSelectedSnippet(snippet);
              }}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-[#0D9488] hover:bg-[#CCFBF1]/25"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#0F172A]">
                  {snippet.title}
                </p>
                <p className="font-mono text-xs text-slate-500">{snippet.language}</p>
              </div>
              <Share2 className="h-4 w-4 shrink-0 text-[#0D9488]" />
            </button>
          ))}
        </div>
      </Modal>

      <ShareSnippetModal
        open={Boolean(selectedSnippet)}
        onClose={() => setSelectedSnippet(null)}
        snippet={selectedSnippet}
        onShared={(created) => setShares((prev) => [created, ...prev])}
      />

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevoke}
        title="Revoke share access"
        message={`Revoke ${revokeTarget?.recipientEmail}'s access to "${revokeTarget?.snippetTitle}"?`}
        confirmLabel="Revoke access"
        loading={revoking}
      />
    </div>
  );
}
