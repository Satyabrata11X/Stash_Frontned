import { Link } from 'react-router-dom';
import { Folder, Star, Clock, Tag as TagIcon, Eye, Pencil } from 'lucide-react';
import { getLanguageBadgeClass, getLanguageLabel } from '../../utils/languages';
import { formatRelativeTime } from '../../utils/format';

export function SnippetCard({
  snippet,
  isFavorited = false,
  onToggleFavorite,
  favoriteBusy = false,
  linkTo,
  permission,
  ownerEmail,
  compact = false,
}) {
  const target = linkTo || `/snippets/${snippet.id}`;
  const previewCode = (snippet.codeContent || '')
    .split('\n')
    .slice(0, compact ? 3 : 4)
    .join('\n');

  return (
    <article className="group flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-[#5EEAD4] hover:shadow-md hover:shadow-teal-950/5">
      <div className="flex items-start justify-between gap-3">
        <Link to={target} className="min-w-0 flex-1 focus:outline-none">
          <h3 className="truncate text-base font-semibold tracking-tight text-[#0F172A] transition-colors group-hover:text-[#0D9488]">
            {snippet.title}
          </h3>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          {permission && (
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                permission === 'EDIT'
                  ? 'border-[#A7F3E9] bg-[#CCFBF1]/70 text-[#0F766E]'
                  : 'border-slate-200 bg-slate-100 text-slate-700'
              }`}
            >
              {permission === 'EDIT' ? (
                <Pencil className="h-2.5 w-2.5" />
              ) : (
                <Eye className="h-2.5 w-2.5" />
              )}
              {permission}
            </span>
          )}

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(snippet)}
              disabled={favoriteBusy}
              className={`rounded-lg p-1.5 transition-colors disabled:opacity-50 ${
                isFavorited
                  ? 'bg-amber-50 text-amber-500 hover:bg-amber-100'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-amber-500'
              }`}
              title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star className={`h-4 w-4 ${isFavorited ? 'fill-amber-400' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {snippet.description && (
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
          {snippet.description}
        </p>
      )}

      {ownerEmail && (
        <p className="mt-1.5 truncate text-xs text-slate-500">
          Shared by <span className="font-medium text-slate-700">{ownerEmail}</span>
        </p>
      )}

      <Link
        to={target}
        className="mt-3.5 block overflow-hidden rounded-lg border border-slate-200/80 bg-[#F8FAFC] px-3 py-2.5"
      >
        <pre className="m-0 overflow-hidden font-mono text-xs leading-relaxed text-slate-700 whitespace-pre">
          <code className="block truncate">{previewCode || '// No code content'}</code>
        </pre>
      </Link>

      <div className="mt-auto pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${getLanguageBadgeClass(
              snippet.language
            )}`}
          >
            {getLanguageLabel(snippet.language)}
          </span>

          {snippet.categoryName && (
            <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              <Folder className="h-3 w-3 text-[#0D9488]" />
              {snippet.categoryName}
            </span>
          )}

          {Array.isArray(snippet.tags) &&
            snippet.tags.slice(0, 3).map((tag) => (
              <span
                key={tag.id}
                className="inline-flex items-center gap-1 rounded-md bg-[#CCFBF1]/50 px-2 py-0.5 text-[11px] font-medium text-[#0F766E]"
              >
                <TagIcon className="h-2.5 w-2.5" />
                {tag.name}
              </span>
            ))}

          {Array.isArray(snippet.tags) && snippet.tags.length > 3 && (
            <span className="text-[11px] font-medium text-slate-500">
              +{snippet.tags.length - 3}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Updated {formatRelativeTime(snippet.updatedAt || snippet.createdAt)}
          </span>
          <Link
            to={target}
            className="font-semibold text-[#0D9488] transition-colors hover:text-[#0F766E]"
          >
            Open &rarr;
          </Link>
        </div>
      </div>
    </article>
  );
}
