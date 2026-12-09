import type { ReactNode } from 'react';

// One calm card for anything that fails to load (2026-12-08). It says what
// happened in plain words and offers a retry. The raw error never reaches the
// screen: it goes to the console, where it is useful.

export function ErrorCard({
  title,
  detail = 'check your connection and try again.',
  onRetry,
  retryLabel = 'try again',
  children,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
  retryLabel?: string;
  /** A second way out, under the retry button. */
  children?: ReactNode;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-12 text-center">
      <section
        className="flex w-full max-w-sm flex-col items-center gap-3 rounded-xl border border-border-default bg-surface-card p-6"
      >
        <span
          aria-hidden="true"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-border-default text-text-secondary"
        >
          <svg width={24} height={24} viewBox="0 0 24 24" fill="none">
            <path d="M4 12a8 8 0 0113.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.7L4 15.5M4 20v-4.5h4.5" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {/* Only the words are announced, not the buttons under them. */}
        <div role="alert" className="flex flex-col gap-3">
          <h1 className="text-base font-semibold text-text-primary">{title}</h1>
          <p className="text-sm leading-relaxed text-text-secondary">{detail}</p>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-1 min-h-[48px] w-full rounded-lg bg-accent-jargon px-4 text-sm font-semibold text-text-primary transition-colors hover:bg-accent-jargon-hi active:bg-accent-jargon-lo focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon-hi"
          >
            {retryLabel}
          </button>
        )}
        {children}
      </section>
    </div>
  );
}

export const ERROR_CARD_LINK =
  'flex min-h-[44px] w-full items-center justify-center rounded-lg border border-border-default px-4 text-sm font-medium text-text-secondary transition-colors hover:border-accent-jargon/40 hover:text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon-hi';
