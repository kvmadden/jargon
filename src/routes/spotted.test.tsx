import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Spotted from './spotted';
import { useUserStore } from '../stores/user-store';
import { fetchAllTerms, fetchUserProgress, logSpottedScan, fetchPersonalizedRendering } from '../lib/data';
import { _resetClaimedSpottedScanLogsForTest } from '../lib/spotted-recent';
import { PracticeEntry } from '../practice/entry';
import { ExplainTerm } from '../practice/ExplainTerm';

vi.mock('../practice/entry', () => ({ PracticeEntry: vi.fn(() => <div>practice selection</div>) }));
vi.mock('../practice/CaseMatches', () => ({
  CaseMatches: ({text}: {text: string}) => text.includes('UCL') ? <div>control limits case</div> : null,
}));
vi.mock('../practice/ExplainTerm', () => ({ ExplainTerm: vi.fn(() => <button>ask about this term</button>) }));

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
vi.mock('../lib/data', () => ({
  fetchAllTerms: vi.fn(),
  fetchUserProgress: vi.fn(),
  logSpottedScan: vi.fn(),
  fetchPersonalizedRendering: vi.fn(() => Promise.resolve({ status: 'disabled' })),
  displayableRendering: (r: {status: string; rendering?: unknown}) => r.status === 'fresh' ? r.rendering : null,
  // Added with the recent-scans feature. The route loads this inside the same
  // Promise.all as the other two, so an unmocked (undefined) export throws
  // before .catch can attach, the initial load rejects, and the component never
  // leaves its loading state — which renders as "the textarea does not exist"
  // rather than as an error. Must resolve to an array, not just be a vi.fn().
  fetchRecentSpottedScans: vi.fn(() => Promise.resolve([])),
}));

describe('Spotted route', () => {
  afterEach(() => { vi.unstubAllGlobals(); });
  beforeEach(() => {
    vi.clearAllMocks();
    _resetClaimedSpottedScanLogsForTest();
    vi.stubGlobal('crypto', webcrypto);
    useUserStore.setState({
      user: { id: 'learner-1' } as any,
      session: null,
      loading: false,
    });
    vi.mocked(fetchAllTerms).mockResolvedValue([]);
    vi.mocked(fetchUserProgress).mockResolvedValue({});
  });

  it('renders spotted route with empty text area', async () => {
    render(
      <MemoryRouter>
        <Spotted />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'spotted in the wild' })).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText(/paste a claude code transcript/i),
      ).toBeInTheDocument();
    });
  });

  it('renders empty copy only once on scan with no matching terms', async () => {
    render(
      <MemoryRouter>
        <Spotted />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'spotted in the wild' })).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText(/paste a claude code transcript/i);
    fireEvent.change(textarea, { target: { value: 'some random text' } });
    fireEvent.click(screen.getByRole('button', { name: 'scan' }));

    await waitFor(() => {
      const messages = screen.getAllByText(/scanned\. nothing from your dictionary in this text\./i);
      expect(messages).toHaveLength(1);
    });
  });

  it('shows distinct load-error state when dictionary fetch fails', async () => {
    vi.mocked(fetchAllTerms).mockRejectedValue(new Error('Fetch failed'));

    render(
      <MemoryRouter>
        <Spotted />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /couldn't load dictionary/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    });
  });

  it('renders matched terms, filter chips, and copy recap button on scan', async () => {
    vi.mocked(fetchAllTerms).mockResolvedValue([
      { id: 't1', term: 'closure', one_line_definition: 'function with scope', path: 'dev-concepts' } as any,
    ]);
    vi.mocked(fetchUserProgress).mockResolvedValue({
      t1: { user_id: 'learner-1', term_id: 't1', mastery_score: 0.9, correct_count: 4 } as any,
    });

    // Mock clipboard
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });

    render(
      <MemoryRouter>
        <Spotted />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'spotted in the wild' })).toBeInTheDocument();
    });

    const textarea = screen.getByPlaceholderText(/paste a claude code transcript/i);
    fireEvent.change(textarea, { target: { value: 'javascript uses a closure for scope' } });
    fireEvent.click(screen.getByRole('button', { name: 'scan' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'copy recap' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'all (1)' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'mastered (1)' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /inspect closure/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'copy recap' }));
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalled();
    });
  });

  it('offers practice for matched records without sending the paste to history, practice or AI', async () => {
    const rows = [
      { id:'pdc', term:'proportion of days covered (PDC)', one_line_definition:'Days with medicine on hand.', path:'payer-pbm' },
      { id:'supd', term:'Statin Use in Persons with Diabetes (SUPD)', one_line_definition:'Statin use measure.', path:'payer-pbm' },
    ];
    vi.mocked(fetchAllTerms).mockResolvedValue(rows as any);
    vi.mocked(fetchUserProgress).mockResolvedValue({
      supd: { term_id:'supd', mastery_score:0.9, correct_count:4 } as any,
    });
    vi.mocked(fetchPersonalizedRendering).mockResolvedValueOnce({
      status: 'fresh', rendering: { long_definition: 'Think of a calendar. Each day counts once.' } as any,
    });
    render(<MemoryRouter><Spotted /></MemoryRouter>);
    const note = await screen.findByRole('textbox', { name:'translate a phrase' });
    const pasted = 'Example note, local only. PDC and SUPD. PDC again.';
    fireEvent.change(note, { target: { value: pasted } });
    fireEvent.click(screen.getByRole('button', {name:'scan'}));
    expect(vi.mocked(PracticeEntry).mock.calls.at(-1)?.[0]).toMatchObject({ terms:['pdc','supd'], words:rows });
    expect(fetchPersonalizedRendering).not.toHaveBeenCalled();
    expect(ExplainTerm).not.toHaveBeenCalled();
    await waitFor(() => expect(logSpottedScan).toHaveBeenCalledWith({
      userId:'learner-1', totalWords:2, masteredCount:1, learningCount:0, unseenCount:1, termIds:['supd'],
    }));
    fireEvent.click(screen.getByRole('button', {name:'new (1)'}));
    expect(vi.mocked(PracticeEntry).mock.calls.at(-1)?.[0]).toMatchObject({ terms:['pdc'], words:[rows[0]] });
    fireEvent.click(screen.getAllByRole('button', {name:/inspect proportion of days covered/i})[0]);
    expect(await screen.findByText('Think of a calendar.')).toBeTruthy();
    expect(fetchPersonalizedRendering).toHaveBeenCalledWith('pdc');
    expect(vi.mocked(ExplainTerm).mock.calls.at(-1)?.[0]).toEqual({ user:'learner-1', term:rows[0] });
    for (const fn of [ExplainTerm,PracticeEntry,logSpottedScan,fetchPersonalizedRendering]) {
      expect(JSON.stringify(vi.mocked(fn).mock.calls)).not.toContain('local only');
    }
    fireEvent.change(note, {target:{value:'a new message'}});
    expect(screen.queryByText('practice selection')).toBeNull();
    expect(screen.queryByText('ask about this term')).toBeNull();
  });

  it('offers a relevant case when a phrase has no dictionary match', async () => {
    render(<MemoryRouter><Spotted /></MemoryRouter>);
    const note = await screen.findByRole('textbox');
    fireEvent.change(note,{target:{value:'UCL and LCL'}});
    fireEvent.click(screen.getByRole('button',{name:'scan'}));
    expect(screen.getByText('control limits case')).toBeTruthy();
    expect(PracticeEntry).not.toHaveBeenCalled();
    expect(ExplainTerm).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'clear'}));
    expect(screen.queryByText('control limits case')).toBeNull();
  });
});
