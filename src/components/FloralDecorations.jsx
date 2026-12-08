import { Camera, Flower2 } from 'lucide-react';

/**
 * Subtle handmade botanical floral motif for section accents (never childish or cluttered).
 */
export function LavenderSprig({ className = 'w-8 h-8 text-[#B69AD8]' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M32 56C32 40 32 24 32 10"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="32" cy="12" rx="4" ry="6" fill="#B69AD8" opacity="0.85" />
      <ellipse cx="24" cy="21" rx="4.5" ry="6" transform="rotate(-28 24 21)" fill="#E6D9F5" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="40" cy="21" rx="4.5" ry="6" transform="rotate(28 40 21)" fill="#B69AD8" opacity="0.75" />
      <ellipse cx="23" cy="32" rx="4.5" ry="6" transform="rotate(-32 23 32)" fill="#B69AD8" opacity="0.75" />
      <ellipse cx="41" cy="32" rx="4.5" ry="6" transform="rotate(32 41 32)" fill="#E6D9F5" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="25" cy="43" rx="4" ry="5.5" transform="rotate(-25 25 43)" fill="#E6D9F5" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="39" cy="43" rx="4" ry="5.5" transform="rotate(25 39 43)" fill="#B69AD8" opacity="0.7" />
    </svg>
  );
}

/**
 * Clean studio frame shown ONLY when an item does not yet have an uploaded real product photo.
 * Never substitutes fake stock photos.
 */
export function ProductPhotoPlaceholder({ name, categoryName, compact = false }) {
  return (
    <div className="w-full h-full studio-frame-lavender flex flex-col items-center justify-center p-5 text-center select-none">
      <div className="w-14 h-14 rounded-2xl bg-white/85 border border-[#E6D9F5] shadow-soft flex items-center justify-center mb-3">
        <Flower2 className="w-7 h-7 text-[#76529C]" />
      </div>
      {!compact && (
        <>
          <p className="font-display text-lg font-semibold text-[#39313F] line-clamp-1">
            {name}
          </p>
          <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/80 text-[#76529C] border border-[#E6D9F5]">
            <Camera className="w-3 h-3" />
            {categoryName || 'Handmade Studio Piece'} — Upload photo in Admin
          </span>
        </>
      )}
    </div>
  );
}
