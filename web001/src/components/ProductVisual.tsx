import { useState } from 'react';
import { IllustrationKey } from '../types/commerce';

interface ProductVisualProps {
  src?: string;
  illustrationKey?: IllustrationKey;
  alt: string;
  className?: string;
  cropClass?: string;
  priority?: boolean;
  aspectClass?: string;
}

function StudioIllustration({ kind, label }: { kind: IllustrationKey; label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--bg-photo)] select-none"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.45) 0%, transparent 58%)',
        }}
      />
      <svg
        viewBox="0 0 320 240"
        className="relative h-[78%] w-[78%] text-[var(--text-primary)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="160" cy="206" rx="88" ry="10" fill="currentColor" opacity="0.09" />

        {kind === 'kettle' && (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="86" y="190" width="148" height="12" rx="2" fill="currentColor" fillOpacity="0.12" />
            <path d="M108 188 L116 94 H196 L204 188 Z" fill="currentColor" fillOpacity="0.88" />
            <path d="M122 94 C122 80 190 80 190 94" fill="currentColor" fillOpacity="0.2" />
            <circle cx="156" cy="79" r="6" fill="currentColor" />
            <path d="M112 162 C88 158 72 132 68 92 C66 78 58 74 52 76" strokeWidth="4.5" />
            <path d="M199 108 H222 C232 108 236 116 236 130 V162 C236 172 228 178 218 178 H203" strokeWidth="5" />
            <rect x="196" y="194" width="18" height="4" rx="1" fill="var(--accent-ink)" stroke="none" />
          </g>
        )}

        {kind === 'flask' && (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="128" y="42" width="64" height="20" rx="3" fill="currentColor" fillOpacity="0.85" />
            <line x1="138" y1="42" x2="138" y2="62" stroke="var(--bg-photo)" strokeWidth="1.2" opacity="0.5" />
            <line x1="148" y1="42" x2="148" y2="62" stroke="var(--bg-photo)" strokeWidth="1.2" opacity="0.5" />
            <line x1="172" y1="42" x2="172" y2="62" stroke="var(--bg-photo)" strokeWidth="1.2" opacity="0.5" />
            <line x1="182" y1="42" x2="182" y2="62" stroke="var(--bg-photo)" strokeWidth="1.2" opacity="0.5" />
            <path
              d="M122 80 C122 68 130 62 142 62 H178 C190 62 198 68 198 80 V188 C198 196 192 202 184 202 H136 C128 202 122 196 122 188 Z"
              fill="currentColor"
              fillOpacity="0.16"
            />
            <line x1="138" y1="82" x2="138" y2="188" stroke="currentColor" opacity="0.22" strokeWidth="4" />
            <rect x="148" y="128" width="24" height="2" fill="var(--accent-ink)" stroke="none" />
          </g>
        )}

        {kind === 'desk-clock' && (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="92" y="54" width="136" height="136" rx="14" fill="currentColor" fillOpacity="0.12" />
            <rect x="104" y="66" width="112" height="112" rx="10" fill="var(--bg-surface)" />
            <circle cx="160" cy="122" r="44" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.2" />
            <line x1="160" y1="84" x2="160" y2="91" strokeWidth="2.5" />
            <line x1="160" y1="153" x2="160" y2="160" strokeWidth="2.5" />
            <line x1="122" y1="122" x2="129" y2="122" strokeWidth="2.5" />
            <line x1="191" y1="122" x2="198" y2="122" strokeWidth="2.5" />
            <line x1="160" y1="122" x2="160" y2="96" strokeWidth="3" />
            <line x1="160" y1="122" x2="184" y2="122" strokeWidth="2.4" />
            <line x1="160" y1="122" x2="142" y2="142" stroke="var(--accent-ink)" strokeWidth="1.8" />
            <circle cx="160" cy="122" r="3.5" fill="currentColor" />
          </g>
        )}

        {kind === 'knit-sweater' && (
          <g stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M124 54 C138 66 182 66 196 54 L228 68 L254 148 L224 156 L208 106 V192 H112 V106 L96 156 L66 148 L92 68 Z"
              fill="currentColor"
              fillOpacity="0.12"
            />
            <path d="M128 56 C142 74 178 74 192 56" strokeWidth="3" />
            <line x1="124" y1="78" x2="124" y2="180" strokeOpacity="0.2" />
            <line x1="138" y1="78" x2="138" y2="180" strokeOpacity="0.2" />
            <line x1="152" y1="78" x2="152" y2="180" strokeOpacity="0.2" />
            <line x1="168" y1="78" x2="168" y2="180" strokeOpacity="0.2" />
            <line x1="182" y1="78" x2="182" y2="180" strokeOpacity="0.2" />
            <line x1="196" y1="78" x2="196" y2="180" strokeOpacity="0.2" />
            <rect x="112" y="180" width="96" height="12" fill="currentColor" fillOpacity="0.2" />
          </g>
        )}

        {kind === 'trainer-shoe' && (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M66 152 C64 134 74 112 90 98 L108 112 C124 120 142 114 156 96 L186 124 C208 134 236 138 256 148 C264 152 266 164 256 170 H72 C64 170 62 162 66 152 Z"
              fill="currentColor"
              fillOpacity="0.14"
            />
            <path
              d="M64 170 H258 C262 182 248 190 226 190 H82 C68 190 60 182 64 170 Z"
              fill="var(--bg-surface)"
            />
            <path d="M74 182 H246" stroke="var(--accent-ink)" strokeWidth="2.4" />
            <path d="M138 114 L152 128 M150 106 L164 120 M162 100 L174 112" strokeWidth="2" />
            <path d="M98 152 H178" strokeOpacity="0.3" strokeWidth="1.5" />
          </g>
        )}

        {kind === 'desk-stand' && (
          <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M78 188 H242 L206 116 L98 76 L88 94 L182 132 L212 174 H78 Z"
              fill="currentColor"
              fillOpacity="0.16"
            />
            <line x1="94" y1="84" x2="196" y2="122" stroke="var(--accent-ink)" strokeWidth="3.5" />
            <line x1="78" y1="188" x2="242" y2="188" strokeWidth="3.2" />
          </g>
        )}
      </svg>
      <span className="font-mono-code absolute bottom-3 left-3 text-[11px] tracking-wide text-[var(--text-muted)]">
        Studio Plate
      </span>
    </div>
  );
}

export function ProductVisual({
  src,
  illustrationKey,
  alt,
  className = '',
  cropClass = 'object-center',
  priority = false,
  aspectClass = 'aspect-[4/3]',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[var(--bg-photo)] ${aspectClass} ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${cropClass}`}
        />
      ) : illustrationKey ? (
        <StudioIllustration kind={illustrationKey} label={alt} />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center bg-[var(--bg-photo)] p-6 text-center"
        >
          <span className="font-display text-lg text-[var(--text-primary)]">{alt}</span>
          <span className="mt-1 text-xs text-[var(--text-muted)]">VELD Studio Archive</span>
        </div>
      )}
    </div>
  );
}
