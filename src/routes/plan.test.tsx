import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Plan from './plan';
import Study from './study';
import Words from './words';
import { fetchAllTerms, fetchStreakLog, fetchUserProfile, fetchUserProgress } from '../lib/data';
import { GUIDED_PROGRAMS } from '../lib/guided-programs';
import { dayKey, loadGoals, programTermIds } from '../lib/plan';
import { useLessonStore } from '../stores/lesson-store';
import { useUserStore } from '../stores/user-store';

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
  fetchUserProfile: vi.fn(),
}));

const pbi = programTermIds('pl300-power-bi');
const TERMS = [
  { id: 'git-a', term: 'stash', path: 'git-cli', difficulty: 1 },
  ...pbi.map((id) => ({ id, term: id, path: GUIDED_PROGRAMS['pl300-power-bi'].pathId, difficulty: 1 })),
];

function show(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/plan" element={<Plan />} />
        <Route path="/words" element={<Words />} />
        <Route path="/study" element={<Study />} />
        <Route path="/lesson" element={<p>lesson screen</p>} />
        <Route path="/home" element={<p>today screen</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  useLessonStore.getState().reset();
  useUserStore.setState({ user: { id: 'curator' } as any, session: null, loading: false });
  vi.mocked(fetchAllTerms).mockResolvedValue(TERMS as any);
  vi.mocked(fetchUserProgress).mockResolvedValue({});
  vi.mocked(fetchStreakLog).mockResolvedValue([]);
  vi.mocked(fetchUserProfile).mockResolvedValue({ active_domain: 'coding' } as any);
});

describe('Plan route', () => {
  it('starts empty and adds a goal that is saved on the device', async () => {
    show('/plan');
    expect(await screen.findByText('no goals yet.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '+ add a goal' }));
    const form = screen.getByRole('form', { name: 'add a goal' });
    expect(within(form).getByRole('button', { name: 'add goal' })).toBeDisabled();
    fireEvent.click(within(form).getByRole('radio', { name: /PL-300 Power BI/ }));
    fireEvent.change(within(form).getByLabelText(/your own name for it/i), { target: { value: 'the exam' } });
    fireEvent.change(within(form).getByLabelText(/need it by/i), { target: { value: '2099-01-01' } });
    fireEvent.click(within(form).getByRole('button', { name: 'add goal' }));

    const goal = await screen.findByRole('region', { name: 'goal: the exam' });
    expect(goal).toHaveTextContent('on pace');
    const saved = loadGoals('curator');
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ programId: 'pl300-power-bi', name: 'the exam', targetDate: '2099-01-01', startedOn: dayKey() });
  });

  it('changes a date and removes a goal without touching progress', async () => {
    window.localStorage.setItem('jargon-plan:curator', JSON.stringify({ version: 1, goals: [{ id: 'g1', programId: 'pl300-power-bi', name: null, targetDate: null, startedOn: dayKey(), startMastered: 0, source: 'you' }] }));
    show('/plan');
    const goal = await screen.findByRole('region', { name: 'goal: PL-300 Power BI' });
    expect(goal).toHaveTextContent('no date');
    fireEvent.change(within(goal).getByLabelText('date for PL-300 Power BI'), { target: { value: '2099-06-01' } });
    await waitFor(() => expect(loadGoals('curator')[0]!.targetDate).toBe('2099-06-01'));
    // A year typed one digit at a time passes through 0002, 0020 and 0202.
    // None of those may be saved or wipe the date already there.
    const field = () => within(screen.getByRole('region', { name: 'goal: PL-300 Power BI' })).getByLabelText('date for PL-300 Power BI');
    for (const partial of ['0002-06-01', '0020-06-01', '0202-06-01', '']) {
      fireEvent.change(field(), { target: { value: partial } });
      expect(loadGoals('curator')[0]!.targetDate).toBe('2099-06-01');
    }
    fireEvent.change(field(), { target: { value: '2098-06-01' } });
    await waitFor(() => expect(loadGoals('curator')[0]!.targetDate).toBe('2098-06-01'));
    // Emptying the field and leaving it clears the date.
    fireEvent.change(field(), { target: { value: '' } });
    fireEvent.blur(field());
    await waitFor(() => expect(loadGoals('curator')[0]!.targetDate).toBeNull());
    fireEvent.change(field(), { target: { value: '2099-06-01' } });
    await waitFor(() => expect(loadGoals('curator')[0]!.targetDate).toBe('2099-06-01'));
    fireEvent.click(within(screen.getByRole('region', { name: 'goal: PL-300 Power BI' })).getByRole('button', { name: 'remove' }));
    await waitFor(() => expect(loadGoals('curator')).toHaveLength(0));
  });

  it('turns the course pinned to the profile into a saved goal when it gets a date', async () => {
    vi.mocked(fetchUserProfile).mockResolvedValue({ active_domain: 'ai', guided_program_id: 'pl300-power-bi' } as any);
    show('/plan');
    const goal = await screen.findByRole('region', { name: 'goal: PL-300 Power BI' });
    expect(goal).toHaveTextContent(/pinned to your profile/i);
    expect(within(goal).queryByRole('button', { name: 'remove' })).toBeNull();
    expect(loadGoals('curator')).toHaveLength(0);
    fireEvent.change(within(goal).getByLabelText('date for PL-300 Power BI'), { target: { value: '2099-06-01' } });
    await waitFor(() => expect(loadGoals('curator')).toHaveLength(1));
  });

  it('reads a pasted ascent cert plan and adds its course', async () => {
    show('/plan');
    await screen.findByText('no goals yet.');
    fireEvent.click(screen.getByRole('button', { name: 'bring in a cert plan from ascent' }));
    const box = screen.getByLabelText('ascent cert plan export');
    fireEvent.change(box, { target: { value: 'not the export' } });
    fireEvent.click(screen.getByRole('button', { name: 'read it' }));
    expect(screen.getByRole('status')).toHaveTextContent(/isn't the ascent export/i);

    fireEvent.change(box, { target: { value: JSON.stringify([{ id: 'power-bi', name: 'Power BI Data Analyst', steps: [{ title: 'Study', jargon_program: 'pl300-power-bi' }] }]) } });
    fireEvent.click(screen.getByRole('button', { name: 'read it' }));
    expect(screen.getByRole('status')).toHaveTextContent('found 1 course in your ascent plan.');
    fireEvent.click(screen.getByRole('button', { name: 'add' }));
    await waitFor(() => expect(loadGoals('curator')[0]).toMatchObject({ programId: 'pl300-power-bi', source: 'ascent' }));
    expect(await screen.findByText('in your plan')).toBeInTheDocument();
  });
});

describe('Study action', () => {
  it('starts the next session and opens the lesson', async () => {
    show('/study');
    expect(await screen.findByText('lesson screen')).toBeInTheDocument();
    const s = useLessonStore.getState();
    expect(s.active).toBe(true);
    expect(s.pathId).toBe('git-cli');
  });

  it('opens the lesson already in progress instead of starting another', async () => {
    useLessonStore.getState().start('git-cli', [TERMS[0], TERMS[1]] as any);
    useLessonStore.setState({ currentIndex: 1 });
    const session = useLessonStore.getState().sessionId;
    show('/study');
    expect(await screen.findByText('lesson screen')).toBeInTheDocument();
    expect(useLessonStore.getState().sessionId).toBe(session);
    expect(useLessonStore.getState().currentIndex).toBe(1);
  });

  it('goes back to today when there is nothing to study', async () => {
    vi.mocked(fetchAllTerms).mockResolvedValue([]);
    show('/study');
    expect(await screen.findByText('today screen')).toBeInTheDocument();
    expect(useLessonStore.getState().active).toBe(false);
  });
});

describe('Words route', () => {
  it('lists every course and the paths of the active world, with nothing cut off', async () => {
    show('/words');
    expect(await screen.findByRole('heading', { level: 1, name: 'words' })).toBeInTheDocument();
    for (const program of Object.values(GUIDED_PROGRAMS)) {
      expect(screen.getByRole('link', { name: new RegExp(program.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') })).toHaveAttribute('href', `/program/${program.id}`);
    }
    expect(screen.getByRole('link', { name: /git \+ cli/i })).toHaveAttribute('href', '/path/git-cli');
    expect(document.querySelector('[class*="line-clamp"], [class*="truncate"]')).toBeNull();
  });
});
