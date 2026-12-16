import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ReachModel } from './reach-model';

afterEach(cleanup);

const button = (name: string) => screen.getByRole('button', { name });
const slider = () => screen.getByRole('slider', { name: 'Members reached by Store A' });
const change = (n: number) => fireEvent.change(slider(), { target: { value: String(n) } });
const result = () => screen.getByRole('status').textContent;

describe('refill outreach model', () => {
  it('reverses the ranking when the plan counts every flagged member', () => {
    render(<ReachModel />);
    expect(button('Reached').getAttribute('aria-pressed')).toBe('true');
    expect(result()).toContain('Store A leads by 15 percentage points');
    expect(screen.getByText(/45 of 50/)).toBeTruthy();
    expect(screen.getByText(/60 of 80/)).toBeTruthy();
    fireEvent.click(button('All flagged'));
    expect(button('All flagged').getAttribute('aria-pressed')).toBe('true');
    expect(result()).toContain('Store B leads by 15 percentage points');
    expect(screen.getByText(/50 of 100 ·/)).toBeTruthy();
    expect(screen.getByText(/65 of 100 ·/)).toBeTruthy();
  });

  it('keeps the five other pickups separate for all nine steps and identifies the first step above 65', () => {
    render(<ReachModel />);
    expect([slider().getAttribute('min'), slider().getAttribute('max'), slider().getAttribute('step')])
      .toEqual(['10', '90', '10']);
    fireEvent.click(button('All flagged'));
    for (let n = 10; n <= 90; n += 10) {
      change(n);
      expect(slider().getAttribute('aria-valuetext')).toBe(n + ' of 100 members');
      expect(screen.getByText(new RegExp('^' + (n * 9 / 10 + 5) + ' of 100 ·'))).toBeTruthy();
      expect(result()).toContain(n < 70 ? 'Store B leads' : 'Store A leads');
      expect(result()?.includes('20 more people')).toBe(n === 70);
    }
  });

  it('retains the selected reach across views and resets both controls', () => {
    render(<ReachModel />);
    change(70);
    fireEvent.click(button('All flagged'));
    expect(result()).toContain('Store A leads by 3 percentage points');
    fireEvent.click(button('Reached'));
    expect(screen.getByText(/63 of 70/)).toBeTruthy();
    expect(result()).toContain('Store A leads by 15 percentage points');
    fireEvent.click(button('All flagged'));
    fireEvent.click(button('reset'));
    expect(button('Reached').getAttribute('aria-pressed')).toBe('true');
    expect((slider() as HTMLInputElement).value).toBe('50');
  });
});
