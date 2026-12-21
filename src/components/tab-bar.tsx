import { Link, useLocation } from 'react-router-dom';
import { PLACES, STUDY_PATH, activePlace, showsNavigation, type PlaceId } from '../lib/app-chrome';
import './tab-bar.css';
import { useUserStore } from '../stores/user-store';

// Phone and tablet navigation: two places, the study action, two places.
// The study button is the one filled control on the bar and sits where a
// thumb rests. Wide screens get the same places in the app bar instead.
// Labels are text-sm (14px). The bar shows on the term page, where the
// layout spec (tests/e2e/lesson-layout.spec.ts) sets a 14px floor for text.

const ICONS: Record<PlaceId, string> = {
  // 24px grid, 2px round strokes, drawn here so navigation never waits on a network icon.
  today: 'M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1v-8z',
  plan: 'M5 5h14M5 12h9M5 19h5M18 15l2 2 3-4',
  words: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3V4zm0 13a3 3 0 013-3h11',
  you: 'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 8a7 7 0 0114 0',
};

function PlaceTab({ id, label, to, active }: { id: PlaceId; label: string; to: string; active: boolean }) {
  return (
    <Link
      to={to}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-md text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-jargon ${
        active ? 'text-text-primary' : 'text-text-secondary'
      }`}
    >
      <svg width={24} height={24} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d={ICONS[id]}
          stroke="currentColor"
          strokeWidth={active ? 2.25 : 1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={active ? 'font-semibold' : ''}>{label}</span>
    </Link>
  );
}

export function TabBar() {
  const user = useUserStore((s) => s.user);
  const { pathname, search } = useLocation();
  if (!user || !showsNavigation(pathname, search)) return null;
  const current = activePlace(pathname);
  const [first, second, third, fourth] = PLACES;
  return (
    <div className="place-dock lg:hidden">
      {/* Keeps the last of any page clear of the bar: its measured row, plus a 16px
          margin for the study button and its ring, which rise above it. */}
      <div aria-hidden="true" data-tab-bar-spacer="" className="mt-4 h-16 shrink-0 lg:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }} />
      <nav
        aria-label="main"
        data-tab-bar=""
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border-default bg-surface-card lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="place-row mx-auto grid items-center">
          <PlaceTab {...first!} active={current === first!.id} />
          <PlaceTab {...second!} active={current === second!.id} />
          <div className="flex justify-center">
            <Link
              to={STUDY_PATH}
              aria-label="study now"
              className="flex h-16 w-16 -translate-y-3 flex-col items-center justify-center rounded-full bg-accent-jargon text-sm font-semibold text-text-primary ring-4 ring-bg-base transition-colors active:bg-accent-jargon-lo focus:outline-none focus-visible:ring-accent-jargon-hi"
            >
              <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" />
              </svg>
              <span>study</span>
            </Link>
          </div>
          <PlaceTab {...third!} active={current === third!.id} />
          <PlaceTab {...fourth!} active={current === fourth!.id} />
        </div>
      </nav>
    </div>
  );
}
