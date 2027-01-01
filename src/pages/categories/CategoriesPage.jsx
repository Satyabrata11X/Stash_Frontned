import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Plus, Pencil, Trash2, Loader2, ArrowRight } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { snippetService } from '../../services/snippetService';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { EmptyState, ErrorBanner } from '../../components/common/FeedbackStates';
import { LoadingSpinner } from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';
import { extractFieldErrors, formatDate, getErrorMessage } from '../../utils/format';

export function CategoriesPage() {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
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
      const [cats, userSnippets] = await Promise.all([
        categoryService.getMyCategories(),
        snippetService.getMySnippets(),
      ]);
      setCategories(cats);
      setSnippets(userSnippets);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load categories.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const snippetCounts = useMemo(() => {
    const map = new Map();
    for (const s of snippets) {
      if (s.categoryId) {
        map.set(s.categoryId, (map.get(s.categoryId) || 0) + 1);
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

  const openEditModal = (category) => {
    setEditing(category);
    setForm({ name: category.name || '', description: category.description || '' });
    setFormError('');
    setFieldErrors({});
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (!form.name.trim()) {
      setFieldErrors({ name: 'Category name is required.' });
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        const updated = await categoryService.updateCategory(editing.id, form);
        setCategories((prev) =>
          prev.map((item) => (item.id === editing.id ? updated : item))
        );
        toast.success('Category updated.');
      } else {
        const created = await categoryService.createCategory(form);
        setCategories((prev) => [...prev, created]);
        toast.success('Category created.');
      }
      setModalOpen(false);
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setFormError(getErrorMessage(err, 'Could not save category.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.deleteCategory(deleteTarget.id);
      setCategories((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      toast.success('Category deleted. Associated snippets were preserved.');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete category.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Organize snippets into focused collections. Deleting a category keeps its snippets safe.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E]"
        >
          <Plus className="h-4 w-4" />
          New Category
        </button>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories yet"
          description="Create categories like Backend Security, SQL Queries, React Hooks, or DevOps to keep your snippets neatly grouped."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F766E]"
            >
              <Plus className="h-4 w-4" />
              Create Category
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = snippetCounts.get(cat.id) || 0;
            return (
              <div
                key={cat.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#5EEAD4] hover:shadow-md hover:shadow-teal-950/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#CCFBF1]/70 text-[#0D9488]">
                      <FolderKanban className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-[#0F172A]">
                        {cat.name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {count} {count === 1 ? 'snippet' : 'snippets'}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0D9488]"
                      aria-label={`Edit ${cat.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <p className="mt-3 flex-1 text-sm text-slate-600 line-clamp-2">
                  {cat.description || 'No description provided.'}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-400">
                    Created {formatDate(cat.createdAt)}
                  </span>
                  <Link
                    to={`/search?categoryId=${cat.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#0D9488] hover:text-[#0F766E]"
                  >
                    Filter snippets
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={saving ? undefined : () => setModalOpen(false)}
        title={editing ? 'Edit category' : 'New category'}
        description="Category names are unique per account (case-insensitive)."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="cat-name" className="block text-sm font-medium text-[#0F172A]">
              Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              maxLength={100}
              placeholder="e.g., Spring Boot Security"
              required
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
            />
            {fieldErrors.name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="cat-desc" className="block text-sm font-medium text-[#0F172A]">
              Description
            </label>
            <textarea
              id="cat-desc"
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
              {editing ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete category"
        message={`Delete "${deleteTarget?.name}"? Your snippets in this category will NOT be deleted—they will become uncategorized.`}
        confirmLabel="Delete category"
        loading={deleting}
      />
    </div>
  );
}
