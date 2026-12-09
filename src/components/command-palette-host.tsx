// CommandPaletteHost — top-level mount point for the Cmd+K palette.
//
// Builds the command index from the live dictionary + a hardcoded route
// list + a hardcoded action list. Listens for Cmd+K (Mac) / Ctrl+K
// (Win/Linux) at the window level and toggles the palette open/closed.
// Sits inside <AuthGate> in App.tsx so we don't fire dictionary fetches
// before sign-in.
//
// Action dispatch: the palette dispatches a `jargon:command` event with
// the action target ("sign-out", "start-lesson", etc.). This component
// listens for it + does the work. Keeps the palette component pure /
// store-agnostic so it's easy to test.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '../stores/user-store';
import { fetchAllTerms } from '../lib/data';
import type { TermRow } from '../lib/database.types';
import type { Command } from '../lib/command-palette';
import { CommandPalette } from './command-palette';

const ROUTES: Command[] = [
  { id: '/home', kind: 'route', name: 'today', subtitle: 'what is due and how long it takes', keywords: ['home', 'continue', 'due'], target: '/home' },
  { id: '/plan', kind: 'route', name: 'plan', subtitle: 'your goals, their dates and the daily pace', keywords: ['goal', 'date', 'pace', 'exam', 'cert'], target: '/plan' },
  { id: '/words', kind: 'route', name: 'words', subtitle: 'courses, every path and the side doors', keywords: ['paths', 'courses', 'browse', 'library'], target: '/words' },
  { id: '/profile', kind: 'route', name: 'you', subtitle: 'streak, mastery and your profile', keywords: ['profile'], target: '/profile' },
  { id: '/settings', kind: 'route', name: 'settings', subtitle: 'all preferences + diagnostic', target: '/settings' },
  { id: '/questions', kind: 'route', name: 'lesson questions', subtitle: 'saved lesson questions and answers', keywords: ['questions', 'ask', 'inbox'], target: '/questions' },
  { id: '/feedback', kind: 'route', name: 'feedback loop', subtitle: 'your notes, replies, check-ins, and shipped changes', keywords: ['feedback', 'reply', 'check-in', 'inbox'], target: '/feedback' },
  { id: '/spotted', kind: 'route', name: 'spotted in the wild', subtitle: 'paste a transcript, see what you know', keywords: ['paste', 'transcript', 'scan'], target: '/spotted' },
  { id: '/mastered', kind: 'route', name: 'mastered terms', subtitle: 'every term you\'ve internalized, printable', keywords: ['gallery', 'print', 'pdf'], target: '/mastered' },
  { id: '/whats-new', kind: 'route', name: "what's new", subtitle: 'newly ingested terms', keywords: ['new'], target: '/whats-new' },
  { id: '/gift/send', kind: 'route', name: 'gift Jargon', subtitle: 'set up a profile for someone you love', keywords: ['share', 'invite'], target: '/gift/send' },
  { id: '/program/agentic-era-operator', kind: 'route', name: 'agentic era course', subtitle: 'eight guided modules on working with AI agents', keywords: ['second sword', 'agents'], target: '/program/agentic-era-operator' },
  { id: '/atlas', kind: 'route', name: 'concept atlas', subtitle: 'standalone concept-atlas reference page', keywords: ['atlas', 'reference', 'concepts'], target: '/atlas' },
];

const ACTIONS: Command[] = [
  { id: 'action:sign-out', kind: 'action', name: 'sign out', subtitle: 'leave + clear local session', target: 'sign-out' },
];

export function CommandPaletteHost() {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const signOut = useUserStore((s) => s.signOut);
  const [open, setOpen] = useState(false);
  const [terms, setTerms] = useState<TermRow[]>([]);

  // Lazy-load the dictionary the FIRST time the palette opens. Cheap to
  // hold the whole list in memory after that — at ~210 rows × ~600 bytes
  // each, the in-memory cost is well under 200kb.
  useEffect(() => {
    if (!open || !user || terms.length > 0) return;
    let cancelled = false;
    void (async () => {
      try {
        const all = await fetchAllTerms();
        if (!cancelled) setTerms(all);
      } catch {
        /* swallow — palette stays usable without terms */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, user, terms.length]);

  // Global Cmd+K / Ctrl+K listener. Capture phase so a focused input
  // doesn't swallow the chord.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const isToggle = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      if (!isToggle) return;
      e.preventDefault();
      setOpen((o) => !o);
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // Action dispatcher — the palette emits `jargon:command` events with
  // the action target. We resolve the target here so the palette stays
  // store-agnostic.
  useEffect(() => {
    function onCommand(e: Event) {
      const target = (e as CustomEvent<string>).detail;
      if (target === 'sign-out') {
        void signOut().then(() => navigate('/'));
      }
      // Future actions land here as new `if` branches.
    }
    window.addEventListener('jargon:command', onCommand as EventListener);
    // The desktop app bar's search button.
    const onOpenSearch = () => setOpen(true);
    window.addEventListener('jargon:open-search', onOpenSearch);
    return () => {
      window.removeEventListener('jargon:command', onCommand as EventListener);
      window.removeEventListener('jargon:open-search', onOpenSearch);
    };
  }, [navigate, signOut]);

  const commands = useMemo<Command[]>(() => {
    const termCommands: Command[] = terms.map((t) => ({
      id: t.id,
      kind: 'term',
      name: t.term,
      subtitle: t.one_line_definition,
      keywords: [t.path],
      target: `/term/${t.id}`,
    }));
    return [...ROUTES, ...ACTIONS, ...termCommands];
  }, [terms]);

  // Suppress the palette entirely until sign-in — pre-auth surfaces
  // (splash) shouldn't see Cmd+K do anything useful.
  if (!user) return null;

  return (
    <>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        commands={commands}
      />
    </>
  );
}
