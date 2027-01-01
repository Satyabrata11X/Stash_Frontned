import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Save, Tag as TagIcon, Check } from 'lucide-react';
import { snippetService } from '../../services/snippetService';
import { categoryService } from '../../services/categoryService';
import { tagService } from '../../services/tagService';
import { shareService } from '../../services/shareService';
import { CodeEditor } from '../../components/snippets/CodeEditor';
import { LoadingSpinner } from '../../components/common/LoadingState';
import { ErrorBanner } from '../../components/common/FeedbackStates';
import { useToast } from '../../context/ToastContext';
import { SUPPORTED_LANGUAGES } from '../../utils/languages';
import { extractFieldErrors, getErrorMessage } from '../../utils/format';

export function SnippetFormPage({ mode = 'create', isShared = false }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    title: '',
    description: '',
    language: 'javascript',
    codeContent: '',
    notes: '',
    categoryId: '',
  });
  const [selectedTagIds, setSelectedTagIds] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [sharedOwnerEmail, setSharedOwnerEmail] = useState('');
  const [sharedDenied, setSharedDenied] = useState(false);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    setSharedDenied(false);

    try {
      if (isShared && isEdit) {
        const shared = await shareService.getSharedSnippet(id);
        if (shared.permission !== 'EDIT') {
          setSharedDenied(true);
          setLoading(false);
          return;
        }
        setSharedOwnerEmail(shared.ownerEmail || '');
        const s = shared.snippet;
        setForm({
          title: s.title || '',
          description: s.description || '',
          language: s.language || 'javascript',
          codeContent: s.codeContent || '',
          notes: s.notes || '',
          categoryId: s.categoryId || '',
        });
      } else {
        const [cats, userTags, snippet] = await Promise.all([
          categoryService.getMyCategories(),
          tagService.getMyTags(),
          isEdit ? snippetService.getSnippetById(id) : Promise.resolve(null),
        ]);
        setCategories(cats);
        setTags(userTags);
        if (snippet) {
          setForm({
            title: snippet.title || '',
            description: snippet.description || '',
            language: snippet.language || 'javascript',
            codeContent: snippet.codeContent || '',
            notes: snippet.notes || '',
            categoryId: snippet.categoryId || '',
          });
          setSelectedTagIds(
            Array.isArray(snippet.tags) ? snippet.tags.map((t) => t.id) : []
          );
        }
      }
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Unable to load snippet editor data.'));
    } finally {
      setLoading(false);
    }
  }, [id, isEdit, isShared]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((item) => item !== tagId) : [...prev, tagId]
    );
  };

  const validate = () => {
    const errors = {};
    if (!form.title.trim()) {
      errors.title = 'Snippet title is required.';
    } else if (form.title.trim().length > 150) {
      errors.title = 'Title cannot exceed 150 characters.';
    }
    if (!form.language.trim()) {
      errors.language = 'Programming language is required.';
    } else if (form.language.trim().length > 50) {
      errors.language = 'Language cannot exceed 50 characters.';
    }
    if (!form.codeContent || !form.codeContent.trim()) {
      errors.codeContent = 'Code content is required.';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      if (isShared && isEdit) {
        await snippetService.updateSnippet(id, {
          title: form.title,
          description: form.description,
          language: form.language,
          codeContent: form.codeContent,
          notes: form.notes,
          categoryId: null, // Backend ignores category changes for non-owners
        });
        toast.success('Shared snippet updated successfully.');
        navigate(`/shared/snippets/${id}`, { replace: true });
      } else if (isEdit) {
        await snippetService.updateSnippet(id, form);
        await snippetService.updateSnippetTags(id, selectedTagIds);
        toast.success('Snippet updated successfully.');
        navigate(`/snippets/${id}`, { replace: true });
      } else {
        const created = await snippetService.createSnippet(form);
        if (selectedTagIds.length > 0) {
          await snippetService.updateSnippetTags(created.id, selectedTagIds);
        }
        toast.success('Snippet created successfully.');
        navigate(`/snippets/${created.id}`, { replace: true });
      }
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setSubmitError(getErrorMessage(err, 'Could not save snippet.'));
    } finally {
      setSubmitting(false);
    }
  };

  const backHref = isShared
    ? `/shared/snippets/${id}`
    : isEdit
      ? `/snippets/${id}`
      : '/snippets';

  if (loading) {
    return <LoadingSpinner label="Preparing snippet editor..." />;
  }

  if (sharedDenied) {
    return (
      <div className="space-y-4">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0D9488]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to shared snippet
        </Link>
        <ErrorBanner
          title="Read-only access"
          message="You only have VIEW permission for this shared snippet and cannot edit its contents."
        />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0D9488]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <ErrorBanner message={loadError} onRetry={loadInitialData} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#0D9488]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A]">
            {isShared
              ? 'Edit Shared Snippet'
              : isEdit
                ? 'Edit Snippet'
                : 'Create Snippet'}
          </h1>
          {isShared && sharedOwnerEmail && (
            <p className="mt-1 text-sm text-slate-600">
              Owned by <span className="font-medium text-[#0F172A]">{sharedOwnerEmail}</span>{' '}
              &middot; EDIT permission (category &amp; tags are owner-managed)
            </p>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {submitError && (
          <div
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
            role="alert"
          >
            {submitError}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Primary fields */}
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div>
                <label
                  htmlFor="snippet-title"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="snippet-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  maxLength={150}
                  placeholder="e.g., Spring Security JWT Authentication Filter"
                  required
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
                />
                {fieldErrors.title && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.title}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="snippet-description"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Description
                </label>
                <textarea
                  id="snippet-description"
                  rows={2}
                  value={form.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Brief summary of what this snippet solves..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
                />
              </div>
            </div>

            {/* Code Editor */}
            <div>
              <CodeEditor
                label="Code Content"
                language={form.language}
                value={form.codeContent}
                onChange={(val) => updateField('codeContent', val)}
                height="420px"
              />
              {fieldErrors.codeContent && (
                <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.codeContent}</p>
              )}
            </div>

            {/* Notes */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <label
                htmlFor="snippet-notes"
                className="block text-sm font-medium text-[#0F172A]"
              >
                Technical notes
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Record edge cases, setup steps, gotchas, or usage commands.
              </p>
              <textarea
                id="snippet-notes"
                rows={4}
                value={form.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                placeholder="Notes for future reference..."
                className="mt-2.5 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
              />
            </div>
          </div>

          {/* Metadata sidebar */}
          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div>
                <label
                  htmlFor="snippet-language"
                  className="block text-sm font-medium text-[#0F172A]"
                >
                  Programming language <span className="text-rose-500">*</span>
                </label>
                <select
                  id="snippet-language"
                  value={
                    SUPPORTED_LANGUAGES.some((l) => l.value === form.language)
                      ? form.language
                      : '__custom__'
                  }
                  onChange={(e) => {
                    if (e.target.value !== '__custom__') {
                      updateField('language', e.target.value);
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                  {!SUPPORTED_LANGUAGES.some((l) => l.value === form.language) && (
                    <option value="__custom__">{form.language} (custom)</option>
                  )}
                </select>
                {fieldErrors.language && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.language}</p>
                )}
              </div>

              {!isShared && (
                <div>
                  <label
                    htmlFor="snippet-category"
                    className="block text-sm font-medium text-[#0F172A]"
                  >
                    Category
                  </label>
                  <select
                    id="snippet-category"
                    value={form.categoryId}
                    onChange={(e) => updateField('categoryId', e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {categories.length === 0 && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      No categories yet.{' '}
                      <Link to="/categories" className="text-[#0D9488] hover:underline">
                        Create one
                      </Link>
                    </p>
                  )}
                </div>
              )}
            </div>

            {!isShared && (
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F172A]">
                    <TagIcon className="h-4 w-4 text-[#0D9488]" />
                    Tags
                  </span>
                  <Link
                    to="/tags"
                    className="text-xs font-semibold text-[#0D9488] hover:text-[#0F766E]"
                  >
                    Manage tags
                  </Link>
                </div>

                {tags.length === 0 ? (
                  <p className="mt-3 text-xs text-slate-500">
                    No tags available yet. Create tags on the Tags page to organize snippets.
                  </p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tags.map((tag) => {
                      const active = selectedTagIds.includes(tag.id);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => toggleTag(tag.id)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                            active
                              ? 'border-[#0D9488] bg-[#CCFBF1]/80 text-[#0F766E]'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                          {tag.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F766E] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {submitting
                  ? 'Saving...'
                  : isEdit
                    ? 'Save Changes'
                    : 'Create Snippet'}
              </button>
              <Link
                to={backHref}
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
