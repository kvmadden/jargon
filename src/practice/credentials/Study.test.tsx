import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import Study from './Study';
import { checkpoint } from './checkpoint';
import { packs, trackInfo, displayOrder, type Track } from './packs';
import { AigpStudy } from '../aigp/AigpStudy';
import { PracticeWorkspace } from '../../routes/practice';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
const show = (path = '/practice?cert=all', user = 'reader') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Study user={user} />
    </MemoryRouter>,
  );
it('opens a full exam without the older practice view or any hints', async () => {
  render(
    <MemoryRouter initialEntries={['/practice?q=AIGP&set=diagnostic']}>
      <PracticeWorkspace user="example" />
    </MemoryRouter>,
  );
  const start = await screen.findByRole('button', { name: /start full diagnostic/ });
  expect(screen.queryByText(/legacy review/)).toBeNull();
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(start);
  expect(screen.getByText('question 1 of 100')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /cross out/ })).toBeNull();
  expect(screen.queryByRole('button', { name: 'note' })).toBeNull();
  expect(screen.queryByText(/topic index/)).toBeNull();
  expect(screen.queryByText(/answer review/)).toBeNull();
});
it('keeps short and full progress independent and preserves a learner’s private scratchpad', () => {
  show();
  fireEvent.click(screen.getByText(/only 20 minutes/));
  fireEvent.click(screen.getByText(/start 20-minute check/));
  fireEvent.click(screen.getByText('scratchpad'));
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'temporary notes' } });
  fireEvent.click(screen.getByText('flag'));
  fireEvent.click(screen.getByText(/all study paths/));
  fireEvent.click(screen.getByText(/open full diagnostic/));
  expect(screen.getByText(/start full diagnostic/)).toBeTruthy();
  cleanup();
  show('/practice?q=AIGP&set=check', 'other');
  expect(screen.getByText(/start 20-minute check/)).toBeTruthy();
  cleanup();
  show('/practice?q=AIGP&set=check');
  fireEvent.click(screen.getByText('scratchpad'));
  expect(screen.getByDisplayValue('temporary notes')).toBeTruthy();
  expect(screen.getByText('flagged')).toBeTruthy();
});
it('keeps every decision and its consequence independent of display order', () => {
  expect(Object.values(packs).map((l) => l.length)).toEqual([5, 6, 12, 10]);
  for (const rows of Object.values(packs)) {
    const counts = [0, 0, 0];
    rows.forEach((row, n) => {
      expect(new Set(row.answers.map((a) => a[0])).size).toBe(3);
      expect(row.answers.every((a) => a[1].length > 15)).toBe(true);
      expect(JSON.stringify(row)).not.toMatch(/[;—]/);
      const order = displayOrder[n]!;
      expect([...order].sort()).toEqual([0, 1, 2]);
      counts[order.indexOf(row.best)]++;
    });
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
  }
});
it.each(Object.keys(packs) as Track[])(
  'walks the entire %s story, reviews choices and can restart',
  (track) => {
    show('/practice?cert=' + track);
    expect(screen.getByRole('heading', { name: trackInfo[track].title })).toBeTruthy();
    const list = packs[track];
    for (const [n, row] of list.entries()) {
      expect(screen.getByText(row.ask)).toBeTruthy();
      const x = (row.best + (n % 2)) % 3;
      const answer = screen.getByText(row.answers[x]![0]);
      fireEvent.click(answer);
      expect(within(screen.getByRole('status')).getByText(row.term)).toBeTruthy();
      expect(screen.getByText(row.answers[x]![1])).toBeTruthy();
      fireEvent.click(screen.getByText(n === list.length - 1 ? /review the story/ : /next decision/));
    }
    expect(
      screen.getByText(Math.ceil(list.length / 2) + ' of ' + list.length + ' best choices'),
    ).toBeTruthy();
    fireEvent.click(screen.getByText('play again'));
    fireEvent.click(screen.getByText('restart story'));
    expect(screen.getByText(list[0]!.ask)).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  },
);
it('isolates learner and story progress, and gracefully handles malformed progress or denied storage', () => {
  show('/practice?cert=CSPO');
  fireEvent.click(screen.getByText(/entire order/));
  fireEvent.click(screen.getByText(/next decision/));
  cleanup();
  show('/practice?cert=CSPO', 'other');
  expect(screen.getByText('Monday · 4:57 PM')).toBeTruthy();
  cleanup();
  show('/practice?cert=CSPO');
  expect(screen.getByText('Tuesday · the receipt')).toBeTruthy();
  cleanup();
  localStorage.setItem('jargon:story:1:CSPO:reader', '{"index":90,"picks":[3]}');
  show('/practice?cert=CSPO');
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw Error('storage unavailable');
  });
  fireEvent.click(screen.getByText(/entire order/));
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(within(screen.getByRole('status')).getByText('Correct')).toBeVisible();
});
it('prevents an accidental one-letter recall and opens a direct test after switching tracks', () => {
  const component = (route: string) => (
    <MemoryRouter initialEntries={[route]}>
      <AigpStudy user="reader" />
    </MemoryRouter>
  );
  render(component('/practice?q=AIGP'));
  fireEvent.click(screen.getByText(/recall without looking/));
  const input = screen.getByLabelText(/who offers the AIGP credential/i);
  fireEvent.change(input, { target: { value: 'I' } });
  fireEvent.click(screen.getByText('check recall'));
  expect(screen.getByRole('status').textContent).not.toContain('That matches');
  fireEvent.change(input, { target: { value: ' iapp ' } });
  fireEvent.click(screen.getByText('check recall'));
  expect(screen.getByRole('status').textContent).toContain('That matches');
  fireEvent.click(screen.getByRole('button', { name: 'cphq' }));
  cleanup();
  render(component('/practice?q=AIGP&set=timed'));
  expect(screen.getByRole('button', { name: 'start timed practice' })).toBeTruthy();
});

it('lets the learner attempt a blank before seeing its answer without changing the test score', () => {
  show('/practice?q=AIGP&set=check');
  fireEvent.click(screen.getByText(/start 20-minute check/));
  fireEvent.click(screen.getByText('review / finish'));
  fireEvent.click(screen.getByText('submit and see results'));
  expect(screen.getByText('0 / 12 correct')).toBeTruthy();
  expect(screen.queryByText(/The reminder count contains future information/)).toBeNull();
  fireEvent.click(screen.getByText(/^1 · time of prediction/));
  fireEvent.click(screen.getByText(/Rebuild every record/));
  expect(screen.getByRole('status').textContent).toContain('correct on review');
  expect(screen.getByText(/The reminder count contains future information/)).toBeTruthy();
  expect(screen.getByText('0 / 12 correct')).toBeTruthy();
});

it('hides every explanation until scoring and contrasts the learner’s exact choice with the key', () => {
  show('/practice?q=AIGP&set=check');
  fireEvent.click(screen.getByText(/start 20-minute check/));
  fireEvent.click(screen.getByText(/Estimate calibration by number of calls/));
  expect(screen.queryByText(/Calibration against a future feature/)).toBeNull();
  fireEvent.click(screen.getByText('review / finish'));
  fireEvent.click(screen.getByText('submit and see results'));
  fireEvent.click(screen.getByRole('button', { name: 'misses' }));
  fireEvent.click(screen.getByText(/^1 · time of prediction/));
  const contrast = screen.getByText(/Calibration against a future feature/);
  expect(contrast.closest('details')?.open).toBe(true);
  expect(screen.getByText(/The second hospital can repeat/).closest('details')?.open).toBe(false);
  fireEvent.click(screen.getByText('compare the other choices'));
  expect(screen.getByText(/The second hospital can repeat/).closest('details')?.open).toBe(true);
});

it('keeps the answer length from giving away the decision', () => {
  const rows = Object.values(packs).flat();
  for (const units of [(s: string) => s.length, (s: string) => s.split(/\s+/).length]) {
    const successes = (rank: typeof Math.max) =>
      rows.reduce((total, q) => {
        const lengths = q.answers.map((a) => units(a[0]));
        const extreme = rank(...lengths);
        return total + (lengths[q.best] === extreme ? 1 / lengths.filter((n) => n === extreme).length : 0);
      }, 0);
    expect(successes(Math.max)).toBeLessThanOrEqual(rows.length * 0.45);
    expect(successes(Math.min)).toBeLessThanOrEqual(rows.length * 0.45);
  }
  for (const q of rows) {
    const lengths = q.answers.map((a) => a[0].length);
    expect(Math.max(...lengths) - Math.min(...lengths), q.chapter).toBeLessThanOrEqual(21);
    expect(new Set(q.answers.map((a) => a[1])).size).toBe(3);
  }
});

it('shows the choice and correction once, and leaves the case in view', () => {
  show('/practice?cert=CSPO');
  const row = packs.CSPO[0]!;
  fireEvent.click(screen.getByText(row.answers[0][0]));
  const feedback = within(screen.getByRole('status'));
  expect(feedback.getByText(row.answers[0][0])).toBeVisible();
  expect(feedback.getByText(row.answers[row.best]![0])).toBeVisible();
  expect(screen.getByText(row.ask)).toBeVisible();
  expect(screen.queryByText(row.answers[2][0])).toBeNull();
  expect(screen.queryByText(/your choice/i)).toBeVisible();
});

it('resumes an older story without attributing new wording to an earlier pick', () => {
  const key = 'jargon:story:1:CSPO:reader';
  localStorage.setItem(key, JSON.stringify({ index: 0, picks: [0] }));
  show('/practice?cert=CSPO');
  expect(screen.getByText(/earlier version/i)).toBeVisible();
  expect(screen.queryByText(/your choice/i)).toBeNull();
  expect(screen.getByText(packs.CSPO[0]!.answers[1][0])).toBeVisible();
  fireEvent.click(screen.getByText(/next decision/));
  fireEvent.click(screen.getByText(packs.CSPO[1]!.answers[2][0]));
  expect(screen.getByText(packs.CSPO[1]!.answers[2][1])).toBeVisible();
  cleanup();
  show('/practice?cert=CSPO');
  expect(screen.queryByText(/earlier version/i)).toBeNull();
  fireEvent.click(screen.getByText(/previous decision/));
  expect(screen.getByText(/earlier version/i)).toBeVisible();
  expect(JSON.parse(localStorage.getItem(key)!).picks).toEqual([0, 2]);
});

it('can move to a just tapped word without waiting for a paint', () => {
  show('/practice?q=AIGP&set=check');
  fireEvent.click(screen.getByText(/start 20-minute check/));
  fireEvent.click(screen.getByRole('button', { name: 'highlight' }));
  const first = screen.getAllByRole('button', { name: 'A' })[0]!;
  const second = screen.getByRole('button', { name: 'hospital' });
  // The touch event and the next keyboard press can arrive in one frame.
  fireEvent.pointerDown(second, { pointerType: 'touch' });
  fireEvent.mouseDown(second);
  fireEvent.mouseUp(second);
  fireEvent.click(second);
  expect(second).toHaveAttribute('aria-pressed', 'true');
  first.focus();
  fireEvent.keyDown(first, { key: 'ArrowRight' });
  expect(second).toHaveFocus();
  fireEvent.keyDown(second, { key: ' ' });
  expect(second).toHaveAttribute('aria-pressed', 'false');
});

it('opens all answers for a perfect check and prioritizes guesses when there are no misses', () => {
  for (const guess of [false, true]) {
    show('/practice?q=AIGP&set=check', 'all-right-' + guess);
    fireEvent.click(screen.getByText(/start 20-minute check/));
    checkpoint.items.forEach(({ key }, i) => {
      if (guess && i === 0) fireEvent.click(screen.getByRole('checkbox'));
      fireEvent.click(screen.getAllByRole('radio')[key]!);
      fireEvent.click(
        screen.getByRole('button', { name: i + 1 === checkpoint.items.length ? 'review' : /next/ }),
      );
    });
    fireEvent.click(screen.getByText('submit and see results'));
    expect(screen.getByText('12 / 12 correct')).toBeTruthy();
    expect(screen.getByRole('button', { name: guess ? 'guesses' : 'all' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.queryByText('nothing in this view')).toBeNull();
    cleanup();
  }
});
