import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Home from './home';
import { GUIDED_PROGRAMS } from '../lib/guided-programs';
import { dayKey } from '../lib/plan';
import { useUserStore } from '../stores/user-store';
import { useSettingsStore } from '../stores/settings-store';
import {
  fetchAllTerms,
  fetchUserProgress,
  fetchStreakLog,
  fetchSpottedStats,
  fetchUserProfile,
  fetchWeeklyPortraitData,
} from '../lib/data';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock data-fetching module
// These route tests own a synthetic device plan. Keep reads and writes
// inside the test even when a preview build has an account service configured.
// plan-sync.test.ts exercises the transport and reconciliation separately.
vi.mock('../lib/plan-sync', async (importOriginal) => ({
  ...await importOriginal<typeof import('../lib/plan-sync')>(),
  fetchRemotePlan: vi.fn().mockResolvedValue('unavailable'),
  pushRemotePlan: vi.fn().mockResolvedValue(true),
}));

vi.mock('../lib/data', () => ({
  fetchAllTerms: vi.fn(),
  fetchUserProgress: vi.fn(),
  fetchStreakLog: vi.fn(),
  fetchSpottedStats: vi.fn(),
  fetchUserProfile: vi.fn(),
  fetchWeeklyPortraitData: vi.fn(),
}));

const MOCK_TERMS = [
  {
    id: 'term-1',
    term: 'Git CLI',
    one_line_definition: 'CLI tool for Git',
    path: 'git-cli',
    difficulty: 1,
  },
];

describe('Home route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    useUserStore.setState({
      user: { id: 'curator' } as any,
      session: null,
      loading: false,
    });
    useSettingsStore.setState({
      settings: {
        active_domain: 'coding',
        streak_freezes_available: 2,
        first_personalization_seen_at: null,
      } as any,
    });

    vi.mocked(fetchAllTerms).mockResolvedValue(MOCK_TERMS as any);
    vi.mocked(fetchUserProgress).mockResolvedValue({});
    vi.mocked(fetchStreakLog).mockResolvedValue([]);
    vi.mocked(fetchSpottedStats).mockResolvedValue({ thisWeek: { recognized: 0 } } as any);
    vi.mocked(fetchUserProfile).mockResolvedValue({} as any);
    vi.mocked(fetchWeeklyPortraitData).mockResolvedValue(null);
  });

  it('renders loading state initially', () => {
    // Return a pending promise to keep it loading
    vi.mocked(fetchAllTerms).mockReturnValue(new Promise(() => {}));

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('loading home')).toBeInTheDocument();
  });

  it('opens on one continue card with how much is due and how long it takes', async () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    const card = await screen.findByRole('link', { name: /^continue: 1 due, about 1 min\. start$/i });
    expect(card).toHaveAttribute('href', '/study');
    expect(screen.getByRole('heading', { level: 1, name: '1 due, about 1 min' })).toBeInTheDocument();
    // The path grid moved to the words screen. Today names where the new terms come from.
    expect(screen.getByText(/1 new from git \+ cli/i)).toBeInTheDocument();
    expect(screen.queryByText('dev concepts')).not.toBeInTheDocument();
    // No plan yet: one clear way to make one.
    expect(screen.getByText('no plan yet.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /set a goal/i })).toHaveAttribute('href', '/plan');
  });

  it('makes start a filled button and previews the next session by name only', async () => {
    vi.mocked(fetchAllTerms).mockResolvedValue(MOCK_TERMS as any);
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    const action = await screen.findByTestId('continue-action');
    expect(action).toHaveTextContent('start');
    // Filled at every size: the fill class carries no breakpoint prefix.
    expect(action.className).toMatch(/(^|\s)bg-accent-jargon(\s|$)/);
    expect(action.className).toMatch(/(^|\s)w-full(\s|$)/);
    expect(action.className).toMatch(/min-h-\[48px\]/);

    const next = screen.getByTestId('next-up');
    expect(next).toHaveTextContent('Git CLI');
    // The definition is the answer to the quiz, so it stays out of the preview.
    expect(next).not.toHaveTextContent('CLI tool for Git');
  });

  it('treats the course pinned to the profile as the goal today comes from', async () => {
    vi.mocked(fetchUserProfile).mockResolvedValue({
      user_id: 'learner',
      active_domain: 'ai',
      guided_program_id: 'agentic-era-operator',
    } as any);
    vi.mocked(fetchAllTerms).mockResolvedValue([
      { id: GUIDED_PROGRAMS['agentic-era-operator'].modules[0]!.termIds[0], term: 'agent', path: 'ai-agentic-era', difficulty: 1 },
      { id: 'ai-token', term: 'token', path: 'ai-foundations', difficulty: 1 },
    ] as any);

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('region', { name: /goal: the second sword/i })).toBeInTheDocument();
    expect(screen.getByText(/new from the second sword/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /the whole plan/i })).toHaveAttribute('href', '/plan');
  });

  it('shows a saved goal with its pace', async () => {
    window.localStorage.setItem(
      'jargon-plan:curator',
      JSON.stringify({ version: 1, goals: [{ id: 'g1', programId: 'pl300-power-bi', name: 'the exam', targetDate: '2099-01-01', startedOn: dayKey(), startMastered: 0, source: 'you' }] }),
    );
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );
    const goal = await screen.findByRole('region', { name: 'goal: the exam' });
    expect(goal).toHaveTextContent('on pace');
    expect(goal).toHaveTextContent('1 new term a day gets you there.');
  });

  it('shows error state with retry button when fetchAllTerms fails', async () => {
    vi.mocked(fetchAllTerms).mockRejectedValue(new Error('Network error'));

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /couldn't load today/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });
  });

  it('says so when nothing is due and offers a review of what is known', async () => {
    const masteredProgress = {
      'term-1': {
        term_id: 'term-1',
        user_id: 'curator',
        mastery_score: 0.85,
        correct_count: 4,
        incorrect_count: 0,
        next_review_at: new Date(Date.now() + 86400000 * 2).toISOString(), // due in 2 days
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      },
    };
    vi.mocked(fetchUserProgress).mockResolvedValue(masteredProgress as any);

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { level: 1, name: 'done for today' })).toBeInTheDocument();
    expect(screen.getByText(/next review in about 2 days/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /review anyway/i })).toHaveAttribute('href', '/study?more=1');
  });
});

it('links to the paused diagnostic when Today is offline, without another account’s bookmarks', async () => {
  const { rememberSet } = await import('../practice/assessment/bookmarks');
  useUserStore.setState({ user: { id: 'resume-test' } as any });
  vi.mocked(fetchAllTerms).mockReturnValue(new Promise(() => {}));
  const mark = { id: 'test', cursor: 6, length: 56, interval: 7, form: 0 as const };
  rememberSet('resume-test', mark.id, mark);
  rememberSet('other', mark.id, { ...mark, cursor: 40 });
  render(<MemoryRouter><Home /></MemoryRouter>);
  expect(screen.getByRole('link', { name: /resume CPHQ form A · question 7 of 56/ }))
    .toHaveAttribute('href', '/practice?challenge=1&resume=1');
  expect(screen.queryByText(/question 41/)).toBeNull();
});
