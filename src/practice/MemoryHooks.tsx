import { useState } from 'react';
import { quiet } from './challenge';
import { memoryHooksForIdentifiers, type HookOrigin, type MemoryHook } from './memory-hooks';
import {
  clearCustomMemoryHook,
  dueMemoryHooks,
  readMemoryHookPrefs,
  recordMemoryHookReview,
  updateMemoryHookPref,
  type MemoryHookPref,
  type MemoryHookStore,
} from './memory-hooks-store';

function originBadge(origin: HookOrigin, isCustom: boolean) {
  if (isCustom) return 'Your custom hook · learner edited';
  if (origin === 'invented') return 'Invented memory hook · not official origin';
  return 'Real naming clue';
}

type DrillState =
  | { phase: 'idle' }
  | { phase: 'forward'; revealed: boolean }
  | { phase: 'reverse'; revealed: boolean }
  | { phase: 'done'; remembered: boolean };

function HookCard({
  hook,
  pref,
  onSaveCustom,
  onResetCustom,
  onToggleFallback,
  onReview,
}: {
  hook: MemoryHook;
  pref: MemoryHookPref;
  onSaveCustom: (text: string) => void;
  onResetCustom: () => void;
  onToggleFallback: (useFallback: boolean) => void;
  onReview: (remembered: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(pref.customHook ?? '');
  const [drill, setDrill] = useState<DrillState>({ phase: 'idle' });
  const [missedForward, setMissedForward] = useState(false);

  const hasCustom = Boolean(pref.customHook?.trim());
  const showingFallback = !hasCustom && Boolean(pref.useFallback);
  const activeText = hasCustom
    ? pref.customHook!.trim()
    : showingFallback
      ? hook.fallbackHook
      : hook.primaryHook;
  const activeOrigin = showingFallback ? hook.fallbackOrigin : hook.origin;

  const hidingIdentifier = drill.phase === 'reverse' && !drill.revealed;

  return (
    <article
      aria-label={'Memory hook for ' + hook.identifier}
      className="space-y-2 rounded-lg border border-border-default bg-surface-card p-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-semibold">{hidingIdentifier ? 'Name this item without looking' : hook.identifier}</h4>
        {!hidingIdentifier && (
          <span className="rounded-full border border-border-default px-3 py-1 text-xs text-text-secondary">
            {originBadge(activeOrigin, hasCustom)}
          </span>
        )}
      </div>

      {drill.phase === 'forward' || drill.phase === 'reverse' ? (
        <div className="space-y-3 rounded-lg bg-bg-base p-3" aria-label="Memory hook recall check">
          <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
            {drill.phase === 'forward' ? 'Step 1 of 2 · Forward recall' : 'Step 2 of 2 · Reverse recall'}
          </p>
          <p className="font-semibold">
            {drill.phase === 'forward' ? hook.forwardPrompt : hook.reversePrompt}
          </p>
          {!drill.revealed ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={quiet}
                onClick={() => setDrill({ ...drill, revealed: true })}
              >
                Reveal answer
              </button>
              <button
                type="button"
                className={quiet}
                onClick={() => setDrill({ phase: 'idle' })}
              >
                Cancel
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="font-semibold text-accent-jargon-hi">
                {drill.phase === 'forward' ? hook.forwardAnswer : hook.reverseAnswer}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={quiet}
                  onClick={() => {
                    if (drill.phase === 'forward') {
                      setMissedForward(false);
                      setDrill({ phase: 'reverse', revealed: false });
                    } else {
                      const remembered = !missedForward;
                      onReview(remembered);
                      setDrill({ phase: 'done', remembered });
                    }
                  }}
                >
                  Got it
                </button>
                <button
                  type="button"
                  className={quiet}
                  onClick={() => {
                    if (drill.phase === 'forward') {
                      setMissedForward(true);
                      onToggleFallback(true);
                      setDrill({ phase: 'reverse', revealed: false });
                    } else {
                      onReview(false);
                      setDrill({ phase: 'done', remembered: false });
                    }
                  }}
                >
                  Missed · show backup hook
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <p className="font-medium leading-relaxed">{activeText}</p>
          <p className="text-sm text-text-secondary">
            <span className="font-semibold">Picture:</span> {hook.visual}
          </p>
          {drill.phase === 'done' && (
            <p role="status" className="text-sm text-accent-jargon-hi">
              {drill.remembered
                ? 'Saved. Scheduled for delayed recall later.'
                : 'Switched to backup hook and scheduled a quick delayed re-check.'}
            </p>
          )}
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-text-secondary">Don’t mix up with</p>
            <ul className="space-y-1">
              {hook.contrast.map(([other, diff]) => (
                <li key={other}>
                  <span className="font-semibold">{other}</span> · {diff}
                </li>
              ))}
            </ul>
          </div>
          {editing ? (
            <form
              className="space-y-2 pt-1"
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = draft.trim();
                if (trimmed) onSaveCustom(trimmed);
                setEditing(false);
              }}
            >
              <label className="block text-sm">
                <span className="mb-1 block font-semibold">Your memory hook for {hook.identifier}</span>
                <input
                  type="text"
                  className="min-h-[44px] w-full rounded-lg border border-border-default bg-bg-base px-3"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a short cue that sticks for you"
                />
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="submit" className={quiet}>
                  Save hook
                </button>
                <button
                  type="button"
                  className={quiet}
                  onClick={() => {
                    setDraft(pref.customHook ?? '');
                    setEditing(false);
                  }}
                >
                  Cancel
                </button>
                {hasCustom && (
                  <button
                    type="button"
                    className={quiet}
                    onClick={() => {
                      onResetCustom();
                      setDraft('');
                      setEditing(false);
                    }}
                  >
                    Reset default
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                className={quiet}
                onClick={() => {
                  setMissedForward(false);
                  setDrill({ phase: 'forward', revealed: false });
                }}
              >
                Test recall
              </button>
              <button
                type="button"
                className={quiet}
                onClick={() => {
                  if (hasCustom) onResetCustom();
                  onToggleFallback(!showingFallback);
                }}
              >
                {showingFallback ? 'Use first hook' : 'Try backup hook'}
              </button>
              <button
                type="button"
                className={quiet}
                onClick={() => {
                  setDraft(pref.customHook ?? activeText);
                  setEditing(true);
                }}
              >
                Edit hook
              </button>
            </div>
          )}
        </>
      )}
    </article>
  );
}

export function MemoryHooks({
  user,
  track,
  identifiers,
}: {
  user: string;
  track: 'aigp' | 'cphq';
  identifiers: string[];
}) {
  const [prefs, setPrefs] = useState<MemoryHookStore>(() => readMemoryHookPrefs(user));
  const hooks = memoryHooksForIdentifiers(identifiers);
  const due = dueMemoryHooks(user, track).filter((d) => !hooks.some((h) => h.id === d.id));

  if (!hooks.length && !due.length) return null;

  const renderCard = (hook: MemoryHook) => (
    <HookCard
      key={hook.id}
      hook={hook}
      pref={prefs[hook.id] ?? {}}
      onSaveCustom={(text) => setPrefs(updateMemoryHookPref(user, hook.id, { customHook: text }))}
      onResetCustom={() => setPrefs(clearCustomMemoryHook(user, hook.id))}
      onToggleFallback={(useFallback) => setPrefs(updateMemoryHookPref(user, hook.id, { useFallback }))}
      onReview={(remembered) => setPrefs(recordMemoryHookReview(user, hook.id, { remembered }))}
    />
  );

  return (
    <section aria-label="Memory hooks" className="space-y-3 rounded-xl border border-border-default bg-bg-base p-4">
      <div className="space-y-1">
        <h3 className="font-semibold">Memory hooks</h3>
        <p className="text-sm text-text-secondary">
          Short cues for hard numbers, articles, charts, and formulas. Invented hooks are always labeled as invented so you never mistake them for official origins.
        </p>
      </div>
      {due.length > 0 && (
        <details className="rounded-lg border border-border-default bg-surface-card p-3">
          <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-semibold text-accent-jargon-hi">
            {due.length} {due.length === 1 ? 'item' : 'items'} due for delayed recall
          </summary>
          <div className="mt-2 space-y-3">{due.slice(0, 3).map(renderCard)}</div>
        </details>
      )}
      <div className="space-y-3">{hooks.map(renderCard)}</div>
    </section>
  );
}
