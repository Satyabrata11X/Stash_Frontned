import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tags as TagsIcon, Plus, Pencil, Trash2, Loader2, ArrowRight } from 'lucide-react';
import { tagService } from '../../services/tagService';
import { snippetService } from '../../services/snippetService';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { LoadingSpinner } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';
import { extractFieldErrors, getErrorMessage } from '../../utils/format';

export function TagsPage() {
  const toast = useToast();
  const [tags, setTags] = useState([]);
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [userTags, userSnippets] = await Promise.all([
        tagService.getMyTags(),
        snippetService.getMySnippets(),
      ]);
      setTags(userTags);
      setSnippets(userSnippets);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load tags.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const usageCounts = useMemo(() => {
    const map = new Map();
    for (const s of snippets) {
      if (Array.isArray(s.tags)) {
        for (const t of s.tags) {
          map.set(t.id, (map.get(t.id) || 0) + 1);
        }
      }
    }
    return map;
  }, [snippets]);

  const openCreateModal = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEditModal = (tag) => {
    setEditing(tag);
    setForm({ name: tag.name || '', description: tag.description || '' });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (!form.name.trim()) {
      setFieldErrors({ name: 'Tag name is required.' });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const updated = await tagService.updateTag(editing.id, form);
        setTags((prev) => prev.map((item) => (item.id === editing.id ? updated : item)));
        toast.success('Tag updated.');
      } else {
        const created = await tagService.createTag(form);
        setTags((prev) => [...prev, created]);
        toast.success('Tag created.');
      }
      setModalOpen(false);
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setFormError(getErrorMessage(err, 'Could not save tag.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await tagService.deleteTag(deleteTarget.id);
      setTags((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Tag deleted.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete tag.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">Tags</h1>
          <p className="mt-1 text-sm text-slate-600">
            Cross-cut your library with flexible tags to filter snippets across categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
        >
          <Plus className="h-4 w-4" />
          New Tag
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingSpinner label="Loading tags..." />
      ) : tags.length === 0 ? (
        <EmptyState
          icon={TagsIcon}
          title="No tags yet"
          description="Add tags like jwt, pagination, docker, or regex to assign multiple labels to your snippets."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
            >
              <Plus className="h-4 w-4" />
              Create Tag
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F8FAFC] text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Tag</th>
                  <th className="px-5 py-3.5">Description</th>
                  <th className="px-5 py-3.5">Snippets</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tags.map((tag) => {
                  const count = usageCounts.get(tag.id) || 0;
                  return (
                    <tr key={tag.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CCFBF1]/70 px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
                          <TagsIcon className="h-3 w-3" />
                          {tag.name}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-xs truncate">
                        {tag.description || '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/search?tagId=${tag.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                        >
                          {count} {count === 1 ? 'snippet' : 'snippets'}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(tag)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0D9488]"
                            aria-label={`Edit ${tag.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(tag)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${tag.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={saving ? undefined : () => setModalOpen(false)}
        title={editing ? 'Edit tag' : 'New tag'}
        description="Assign tags to any snippet from the snippet editor or detail view."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="tag-name" className="block text-sm font-medium text-[#0F172A]">
              Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="tag-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              maxLength={100}
              placeholder="e.g., jwt"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="tag-desc" className="block text-sm font-medium text-[#0F172A]">
              Description
            </label>
            <textarea
              id="tag-desc"
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              maxLength={500}
              placeholder="Optional description..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.description}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F766E] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? 'Save Changes' : 'Create Tag'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete tag"
        message={`Remove the "${deleteTarget?.name}" tag from your library? It will be unassigned from any snippets using it.`}
        confirmLabel="Delete tag"
        loading={deleting}
      />
    </div>
  );
}
