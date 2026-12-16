import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { coverageAt, CoverageModel } from './coverage-model';
import { managedCareCases } from './managed-care';

afterEach(cleanup);

it('carries overlap forward once, clips the last fill and preserves the original exhibit', () => {
  const history = managedCareCases[2].evidence;
  const initial = JSON.stringify(history);
  for (let day = 51; day <= 100; day++) {
    const model = coverageAt(day);
    expect(model.start).toBe(Math.max(day, 61));
    expect(model.covered).toBe(Math.min(90, 161 - day));
    expect(model.covered + model.outside).toBe(90);
    expect(model.days.slice(0, 60)).not.toContain(-1);
  }
  expect(JSON.stringify(history)).toBe(initial);
});

it('distinguishes changes in covered days from changes in the group rate', () => {
  render(<CoverageModel />);
  const slider = screen.getByRole('slider');
  const change = (value: number) => fireEvent.change(slider, { target: { value: String(value) } });
  expect(screen.getByText('80%')).toBeTruthy();
  expect(screen.getByText('3/5')).toBeTruthy();
  change(79);
  expect(screen.getByText('82%')).toBeTruthy();
  expect(screen.getByText('3/5')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'day 82' }));
  expect(screen.getByText('79%')).toBeTruthy();
  expect(screen.getByText('2/5')).toBeTruthy();
  change(51);
  expect(screen.getByText(/starts counting on day 61/)).toBeTruthy();
  change(100);
  expect(screen.getByText('61%')).toBeTruthy();
});

it('drops reversed supply, keeps the five eligible members and restores the chosen date', () => {
  render(<CoverageModel />);
  const control = screen.getByRole('checkbox', { name: /last claim reversed/i });
  fireEvent.click(control);
  expect(screen.getByText('60%')).toBeTruthy();
  expect(screen.getByText('2/5')).toBeTruthy();
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('40 uncovered days');
  expect(screen.getByRole('img').querySelectorAll('circle')).toHaveLength(0);
  expect((screen.getByRole('slider') as HTMLInputElement).disabled).toBe(true);
  expect(screen.getByText(/replacement claim/i)).toBeTruthy();
  fireEvent.click(control);
  expect(screen.getByText('80%')).toBeTruthy();
  expect(screen.getByText('3/5')).toBeTruthy();
  expect(screen.getByRole('img').querySelectorAll('circle')).toHaveLength(20);
  for (let day = 51; day <= 100; day++) {
    const reversed = coverageAt(day, true);
    expect(reversed.covered).toBe(60);
    expect(reversed.outside).toBe(0);
    expect(reversed.days.filter(n => n === 2)).toHaveLength(0);
  }
});
