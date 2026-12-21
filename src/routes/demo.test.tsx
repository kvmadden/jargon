import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import Demo from './demo';
import { demoLinks } from '../lib/demo-links';

vi.mock('../components/pronounce-button', () => ({ PronounceButton: () => null }));
afterEach(cleanup);
const visit = (suffix = '') => render(<MemoryRouter initialEntries={['/demo' + suffix]}><Demo /></MemoryRouter>);
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

it.each(['aigp', 'cphq', 'pmp', 'cspo'])('matches the sample to the requested %s study path', key => {
  for (const prefix of ['learn-', 'cert-']) {
    const demo = demoLinks('?study=' + prefix + key + '&email=discard');
    expect(demo.label).toContain(key.toUpperCase());
    expect(demo.href).toBe('/demo?study=' + prefix + key);
    expect(demo.signIn).toBe('/?study=' + prefix + key + '&signin=1');
  }
});

it('contrasts a retry with a separate order and never offers the headline as an answer', () => {
  visit();
  click('shopping');
  click('simulate checkout');
  click('retry payment');
  expect(screen.getByRole('status')).toHaveTextContent('1 charge');
  click('New ID');
  expect(screen.getByRole('status')).toHaveTextContent('2 charges');
  click('Same ID');
  expect(screen.getByRole('status')).toHaveTextContent('1 charge');
  click('check my understanding');
  const exercise = within(screen.getByRole('region', { name: 'practice question' }));
  expect(exercise.getByText(/A café/)).toBeInTheDocument();
  expect(exercise.queryByText(/idempotent/i)).toBeNull();
  expect(exercise.queryByRole('status')).toBeNull();
  click(/A delivery receipt/);
  expect(exercise.getByRole('status')).toHaveTextContent(/attempts/);
  expect(exercise.getByRole('status')).toHaveTextContent(/Your choice/);
  expect(exercise.getByRole('status')).toHaveTextContent(/Best answer/);
  expect(exercise.getAllByText('A credit tied to each original order ID')).toHaveLength(1);
  expect(exercise.queryByRole('checkbox')).toBeNull();
  expect(exercise.getAllByRole('button')).toHaveLength(1);
  expect(screen.getByRole('heading', { name: /What would rule out/ })).toBeVisible();
  click('Back to example');
  expect(screen.queryByRole('region', { name: 'practice question' })).toBeNull();
});

it('teaches how size changes the band before asking for a decision', () => {
  visit('?study=cphq');
  expect(screen.getByText(/four times/i)).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /weekly failure rate/ })).toHaveAccessibleName(/inside/);
  click('200');
  expect(screen.getByRole('img', { name: /weekly failure rate/ })).toHaveAccessibleName(/outside/);
  click('try a practice question');
  expect(screen.queryByText(/three-sigma/i)).toBeNull();
  expect(screen.getByText(/late results/)).toBeInTheDocument();
});

it('reviews misses and guesses without treating a repeated answer as a new first try', () => {
  visit('?study=learn-cspo');
  click('try a practice question');
  fireEvent.click(screen.getByRole('checkbox'));
  click(/orders collected in one visit/);
  expect(screen.getByRole('status')).toHaveTextContent('Correct');
  click('Next case');
  click(/resends per completed/);
  expect(screen.getByRole('status')).toHaveTextContent('removes the people');
  click('Next case');
  click(/The Product Owner/);
  click('Next case');
  click(/Watch members/);
  click('See results');
  expect(screen.getByText('3 of 4 correct on the first try')).toBeVisible();
  click('Review these cases');
  expect(screen.queryByRole('status')).toBeNull();
  expect(screen.getByRole('heading', {name: /review.*1 \/ 2/})).toBeVisible();
  click(/orders collected in one visit/);
  click('Next case');
  click(/Track completion/);
  click('See results');
  expect(screen.getByText('2 of 2 correct on this review')).toBeVisible();
  expect(screen.queryByText(/first try/)).toBeNull();
  expect(screen.queryByRole('button', {name:'Review these cases'})).toBeNull();
});

it('changes the measurement, including the denominator, on the guest AI example', () => {
  visit('?study=learn-aigp');
  expect(screen.getByRole('status')).toHaveTextContent('15 ÷ 25 =60%');
  click('Recall');
  expect(screen.getByRole('status')).toHaveTextContent('15 ÷ 20 =75%');
  click('try a practice question');
  expect(screen.queryByRole('status')).toBeNull();
  click(/24 ÷ 40/);
  expect(screen.getByRole('status')).toHaveTextContent('That measures recall');
  expect(screen.getByRole('status')).toHaveTextContent('24 ÷ 30 = 80%');
});

it('elects to file every delivery even for an identical request', () => {
  visit();
  click('work orders');
  click('report the leak');
  click('resend report');
  expect(screen.getByRole('status')).toHaveTextContent('1 ticket');
  click('File each copy');
  expect(screen.getByRole('status')).toHaveTextContent('2 tickets');
  click('Match by ID');
  expect(screen.getByRole('status')).toHaveTextContent('1 ticket');
});
