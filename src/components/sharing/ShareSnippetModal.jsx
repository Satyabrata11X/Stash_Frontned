import { useState } from 'react';
import { Loader2, Share2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { shareService } from '../../services/shareService';
import { useToast } from '../../context/ToastContext';
import { extractFieldErrors, getErrorMessage } from '../../utils/format';

export function ShareSnippetModal({ open, onClose, snippet, onShared }) {
  const toast = useToast();
  const [recipientEmail, setRecipientEmail] = useState('');
  const [permission, setPermission] = useState('VIEW');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const resetAndClose = () => {
    setRecipientEmail('');
    setPermission('VIEW');
    setError('');
    setFieldErrors({});
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    const trimmedEmail = recipientEmail.trim();
    if (!trimmedEmail) {
      setFieldErrors({ recipientEmail: 'Recipient email is required.' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await shareService.shareSnippet(snippet.id, {
        recipientEmail: trimmedEmail,
        permission,
      });
      toast.success(`Shared "${snippet.title}" with ${created.recipientEmail}.`);
      onShared?.(created);
      resetAndClose();
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(getErrorMessage(err, 'Unable to share this snippet.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!snippet) return null;

  return (
    <Modal
      open={open}
      onClose={submitting ? undefined : resetAndClose}
      title="Share snippet"
      description={`Grant another registered STASH user access to "${snippet.title}".`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            role="alert"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="share-recipient-email"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Recipient email
          </label>
          <input
            id="share-recipient-email"
            type="email"
            value={recipientEmail}
            onChange={(e) => setRecipientEmail(e.target.value)}
            placeholder="teammate@company.com"
            autoComplete="email"
            required
            className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/15"
          />
          {fieldErrors.recipientEmail && (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.recipientEmail}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-[#0F172A]">Permission level</label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {[
              {
                value: 'VIEW',
                label: 'VIEW',
                desc: 'Read code and notes only',
              },
              {
                value: 'EDIT',
                label: 'EDIT',
                desc: 'Can update snippet content',
              },
            ].map((option) => {
              const selected = permission === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPermission(option.value)}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    selected
                      ? 'border-[#0D9488] bg-[#CCFBF1]/40 ring-1 ring-[#0D9488]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="block text-sm font-semibold text-[#0F172A]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {option.desc}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Only the snippet owner can manage categories, tags, sharing, and deletion.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={resetAndClose}
            disabled={submitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D9488] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Share2 className="h-4 w-4" />
            )}
            Share Snippet
          </button>
        </div>
      </form>
    </Modal>
  );
}
