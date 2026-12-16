import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { EquityModel, ValueModel } from './outcome-models';

afterEach(cleanup);
const change = (name: string, count: number) =>
  fireEvent.change(screen.getByRole('slider', { name }), { target: { value: String(count) } });
const result = () => screen.getByRole('status').textContent;

it('weights each patient once and distinguishes two ways to reach 75%', () => {
  render(<EquityModel />);
  expect(result()).toContain('70 of 100 (70%)');
  expect(result()).toContain('Reliable ride group leads by 40 points');
  change('Ride barrier pickups', 15);
  expect(screen.getByRole('img', { name: /15 of 25 · 60%/ })).toBeTruthy();
  expect(result()).toContain('75 of 100 (75%)');
  expect(result()).toContain('20 points');
  fireEvent.click(screen.getByRole('button', { name: 'reset pickups' }));
  change('Reliable ride pickups', 65);
  expect(result()).toContain('75 of 100 (75%)');
  expect(result()).toContain('46.7 points');
  expect(result()).toContain('at least as wide');
});

it('handles a closed gap and a reversed gap without changing group sizes', () => {
  render(<EquityModel />);
  change('Ride barrier pickups', 20);
  expect(result()).toContain('80 of 100');
  expect(result()).toContain('same pickup rate');
  change('Ride barrier pickups', 21);
  expect(result()).toContain('Ride barrier group leads by 4 points');
  change('Reliable ride pickups', 0);
  change('Ride barrier pickups', 0);
  expect(result()).toContain('0 of 100');
  expect(result()).toContain('75 more pickups');
});

it('compares changes even when both groups finish at the same rate', () => {
  render(<ValueModel />);
  expect(result()).toContain('30 estimated extra pickups · $400 each');
  change('Comparison gain', 10);
  expect(screen.getByRole('img', { name: /from 62% to 72%/ })).toBeTruthy();
  expect(result()).toContain('12 − 10 = 2 points');
  expect(result()).toContain('10 estimated extra pickups · $1,200 each');
  change('Comparison gain', 11);
  expect(result()).toContain('5 estimated extra pickups · $2,400 each');
  expect(screen.getByText('$0.60 per member per month')).toBeTruthy();
});

it('keeps the fixed budget and omits the cost ratio for zero or negative estimates', () => {
  render(<ValueModel />);
  change('Comparison gain', 12);
  expect(result()).toContain('Both groups improved equally');
  expect(result()).not.toMatch(/NaN|Infinity|\$/);
  change('Comparison gain', 16);
  expect(result()).toContain('20 pickups short');
  expect(result()).not.toMatch(/NaN|Infinity|\$/);
  expect(screen.getByText('$0.60 per member per month')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'reset comparison' }));
  expect(result()).toContain('$400 each');
});
