import stashLogo from '../../assets/stash-logo.png';
import stashMark from '../../assets/stash-mark.png';

export function BrandLogo({ variant = 'wordmark', className = '', size = 'md' }) {
  if (variant === 'full') {
    const heights = {
      sm: 'h-16',
      md: 'h-24',
      lg: 'h-32',
    };
    return (
      <img
        src={stashLogo}
        alt="STASH — Code · Snippets · Knowledge"
        className={`${heights[size] || heights.md} w-auto object-contain select-none ${className}`}
      />
    );
  }

  const sizes = {
    sm: { img: 'h-7 w-7', text: 'text-base' },
    md: { img: 'h-8 w-8', text: 'text-lg' },
    lg: { img: 'h-10 w-10', text: 'text-xl' },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={stashMark}
        alt="STASH"
        className={`${cfg.img} shrink-0 rounded-lg object-contain`}
      />
      <span
        className={`${cfg.text} font-extrabold tracking-tight text-[#0F172A] leading-none`}
      >
        STASH
      </span>
    </span>
  );
}
