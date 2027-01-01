import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Pencil,
  Trash2,
  Share2,
  Folder,
  Tag as TagIcon,
  Clock,
  Shield,
  Users,
  Check,
  Eye,
} from 'lucide-react';
import { snippetService } from '../../services/snippetService';
import { favoriteService } from '../../services/favoriteService';
import { shareService } from '../../services/shareService';
import { tagService } from '../../services/tagService';
import { CodeEditor } from '../../components/snippets/CodeEditor';
import { ShareSnippetModal } from '../../components/sharing/ShareSnippetModal';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { LoadingSpinner } from '../../components/common/LoadingState';
import { ErrorBanner } from '../../components/common/FeedbackStates';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, getErrorMessage } from '../../utils/format';
import { getLanguageBadgeClass, getLanguageLabel } from '../../utils/languages';

export function SnippetDetailPage({ isShared = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [snippet, setSnippet] = useState(null);
  const [permission, setPermission] = useState('OWNER');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [isFavorited, setIsFavorited] = useState(false);
  const [sentShares, setSentShares] = useState([]);
  const [allTags, setAllTags] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [tagsModalOpen, setTagsModalOpen] = useState(false);
  const [draftTagIds, setDraftTagIds] = useState([]);
  const [savingTags, setSavingTags] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const loadSnippet = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (isShared) {
        const shared = await shareService.getSharedSnippet(id);
        setSnippet(shared.snippet);
        setPermission(shared.permission);
        setOwnerEmail(shared.ownerEmail || '');
      } else {
        const [data, favStatus, shares, userTags] = await Promise.all([
          snippetService.getSnippetById(id),
          favoriteService.getFavoriteStatus(id).catch(() => ({ favorited: false })),
          shareService.getSentShares().catch(() => []),
          tagService.getMyTags().catch(() => []),
        ]);
        setSnippet(data);
        setPermission('OWNER');
        setIsFavorited(Boolean(favStatus?.favorited));
        setSentShares(shares.filter((share) => share.snippetId === data.id));
        setAllTags(userTags);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load this snippet.'));
    } finally {
      setLoading(false);
    }
  }, [id, isShared]);

  useEffect(() => {
    loadSnippet();
  }, [loadSnippet]);

  const handleToggleFavorite = async () => {
    if (!snippet) return;
    setFavoriteBusy(true);
    try {
      if (isFavorited) {
        await favoriteService.removeFavorite(snippet.id);
        setIsFavorited(false);
        toast.success('Removed from favorites.');
      } else {
        await favoriteService.addFavorite(snippet.id);
        setIsFavorited(true);
        toast.success('Added to favorites.');
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update favorite status.'));
    } finally {
      setFavoriteBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!snippet) return;
    setDeleting(true);
    try {
      await snippetService.deleteSnippet(snippet.id);
      toast.success('Snippet deleted.');
      navigate('/snippets', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to delete snippet.'));
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const openTagsModal = () => {
    setDraftTagIds((snippet?.tags || []).map((t) => t.id));
    setTagsModalOpen(true);
  };

  const handleSaveTags = async () => {
    if (!snippet) return;
    setSavingTags(true);
    try {
      const updated = await snippetService.updateSnippetTags(snippet.id, draftTagIds);
      setSnippet(updated);
      toast.success('Snippet tags updated.');
      setTagsModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update tags.'));
    } finally {
      setSavingTags(false);
    }
  };

  const handleUpdateSharePermission = async (shareId, nextPermission) => {
    try {
      const updated = await shareService.updateSharePermission(shareId, nextPermission);
      setSentShares((prev) =>
        prev.map((share) => (share.id === shareId ? updated : share))
      );
      toast.success(`Permission updated to ${nextPermission}.`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update permission.'));
    }
  };

  const handleRevokeShare = async () => {
    if (!revokeTarget) return;
    setRevoking(true);
    try {
      await shareService.revokeShare(revokeTarget.id);
      setSentShares((prev) => prev.filter((share) => share.id !== revokeTarget.id));
      toast.success(`Access revoked for ${revokeTarget.recipientEmail}.`);
      setRevokeTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not revoke access.'));
    } finally {
      setRevoking(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading snippet..." />;
  }

  if (error || !snippet) {
    return (
      <div className="space-y-4">
        <Link
          to={isShared ? '/shared/received' : '/snippets'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0D9488]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <ErrorBanner
          title="Snippet unavailable"
          message={error || 'This snippet could not be found.'}
          onRetry={loadSnippet}
        />
      </div>
    );
  }

  const isOwner = permission === 'OWNER';
  const canEdit = isOwner || permission === 'EDIT';

  return (
    <div className="space-y-6">
      {/* Header & actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <Link
            to={isShared ? '/shared/received' : '/snippets'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#0D9488]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {isShared ? 'Back to Shared with Me' : 'Back to All Snippets'}
          </Link>

          <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {snippet.title}
          </h1>

          {snippet.description && (
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
              {snippet.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 font-mono text-xs font-medium ${getLanguageBadgeClass(
                snippet.language
              )}`}
            >
              {getLanguageLabel(snippet.language)}
            </span>

            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                isOwner
                  ? 'border-[#A7F3E9] bg-[#CCFBF1]/70 text-[#0F766E]'
                  : permission === 'EDIT'
                    ? 'border-teal-200 bg-teal-50 text-teal-700'
                    : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              {isOwner ? (
                <Shield className="h-3 w-3" />
              ) : permission === 'EDIT' ? (
                <Pencil className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
              {permission}
            </span>

            {snippet.categoryName && (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
                <Folder className="h-3 w-3 text-[#0D9488]" />
                {snippet.categoryName}
              </span>
            )}

            {isShared && ownerEmail && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" />
                Owner: <strong className="font-medium text-slate-700">{ownerEmail}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isOwner && (
            <button
              type="button"
              onClick={handleToggleFavorite}
              disabled={favoriteBusy}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                isFavorited
                  ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star className={`h-4 w-4 ${isFavorited ? 'fill-amber-400 text-amber-500' : ''}`} />
              {isFavorited ? 'Favorited' : 'Favorite'}
            </button>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={() => setShareModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A7F3E9] bg-[#CCFBF1]/50 px-3 py-2 text-sm font-semibold text-[#0F766E] transition-colors hover:bg-[#CCFBF1]"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          )}

          {canEdit && (
            <Link
              to={
                isShared
                  ? `/shared/snippets/${snippet.id}/edit`
                  : `/snippets/${snippet.id}/edit`
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D9488] px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E]"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
          )}

          {isOwner && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Main layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <CodeEditor
            label="Source Code"
            language={snippet.language}
            value={snippet.codeContent}
            readOnly
            height="460px"
            showFormat={false}
          />

          {snippet.notes && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h2 className="text-sm font-semibold text-[#0F172A]">Technical Notes</h2>
              <pre className="mt-3 whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-700">
                {snippet.notes}
              </pre>
            </div>
          )}
        </div>

        <div className="space-y-5 lg:col-span-4">
          {/* Tags card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
                <TagIcon className="h-4 w-4 text-[#0D9488]" />
                Tags
              </h2>
              {isOwner && (
                <button
                  type="button"
                  onClick={openTagsModal}
                  className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  Edit tags
                </button>
              )}
            </div>
            {Array.isArray(snippet.tags) && snippet.tags.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {snippet.tags.map((tag) => (
                  <Link
                    key={tag.id}
                    to={isOwner ? `/search?tagId=${tag.id}` : '#'}
                    onClick={(e) => {
                      if (!isOwner) e.preventDefault();
                    }}
                    className={`rounded-full bg-[#CCFBF1]/60 px-2.5 py-1 text-xs font-medium text-[#0F766E] ${
                      isOwner ? 'hover:bg-[#CCFBF1]' : 'cursor-default'
                    }`}
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-2.5 text-xs text-slate-500">No tags assigned.</p>
            )}
          </div>

          {/* Metadata card */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0F172A]">Details</h2>
            <dl className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Visibility</dt>
                <dd className="font-medium text-[#0F172A]">
                  {snippet.visibility || 'PRIVATE'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Created
                </dt>
                <dd className="text-right text-slate-700">
                  {formatDateTime(snippet.createdAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Updated
                </dt>
                <dd className="text-right text-slate-700">
                  {formatDateTime(snippet.updatedAt)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Owner sharing summary */}
          {isOwner && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#0F172A]">Shared access</h2>
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                >
                  + Share
                </button>
              </div>
              {sentShares.length === 0 ? (
                <p className="mt-2.5 text-xs text-slate-500">
                  Private to you. Share with teammates by email when needed.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {sentShares.map((share) => (
                    <li key={share.id} className="py-2.5">
                      <p className="truncate text-xs font-medium text-[#0F172A]">
                        {share.recipientEmail}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <select
                          value={share.permission}
                          onChange={(e) =>
                            handleUpdateSharePermission(share.id, e.target.value)
                          }
                          aria-label={`Permission for ${share.recipientEmail}`}
                          className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-[11px] font-semibold text-slate-700 focus:border-[#0D9488] focus:outline-none"
                        >
                          <option value="VIEW">VIEW</option>
                          <option value="EDIT">EDIT</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(share)}
                          className="text-[11px] font-medium text-rose-600 hover:underline"
                        >
                          Revoke
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Share modal */}
      <ShareSnippetModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        snippet={snippet}
        onShared={(created) => setSentShares((prev) => [created, ...prev])}
      />

      {/* Manage tags modal */}
      <Modal
        open={tagsModalOpen}
        onClose={savingTags ? undefined : () => setTagsModalOpen(false)}
        title="Assign tags"
        description="Choose which tags apply to this snippet."
        maxWidth="max-w-md"
      >
        {allTags.length === 0 ? (
          <p className="text-sm text-slate-600">
            No tags created yet. Visit the{' '}
            <Link to="/tags" className="font-semibold text-[#0D9488] hover:underline">
              Tags page
            </Link>{' '}
            to create your first tag.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => {
              const selected = draftTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() =>
                    setDraftTagIds((prev) =>
                      prev.includes(tag.id)
                        ? prev.filter((item) => item !== tag.id)
                        : [...prev, tag.id]
                    )
                  }
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-[#0D9488] bg-[#CCFBF1]/80 text-[#0F766E]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {selected && <Check className="h-3 w-3" />}
                  {tag.name}
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setTagsModalOpen(false)}
            disabled={savingTags}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveTags}
            disabled={savingTags}
            className="rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60"
          >
            {savingTags ? 'Saving...' : 'Save tags'}
          </button>
        </div>
      </Modal>

      {/* Delete snippet confirm */}
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete snippet"
        message={`Are you sure you want to permanently delete "${snippet.title}"? This will also remove any shares and favorites pointing to it.`}
        confirmLabel="Delete snippet"
        loading={deleting}
      />

      {/* Revoke share confirm */}
      <ConfirmDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevokeShare}
        title="Revoke access"
        message={`Remove ${revokeTarget?.recipientEmail}'s ${revokeTarget?.permission} access to this snippet?`}
        confirmLabel="Revoke access"
        loading={revoking}
      />
    </div>
  );
}
