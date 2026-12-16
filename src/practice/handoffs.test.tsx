import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AccessModel, SafetyModel } from './handoffs';

afterEach(cleanup);

describe('access from the first rejection', () => {
  it('starts at the case timestamps and keeps a waiting patient in the denominator', () => {
    render(<AccessModel />);
    const slider = screen.getByRole('slider', { name: 'Plan review in hours' });
    const status = screen.getByRole('status');
    expect(status.textContent).toContain('Approval · 1 of 1 at hour 28');
    expect(status.textContent).toContain('Still waiting at hour 72 · 42 h after payment');
    expect(screen.getByRole('img').getAttribute('aria-label')).toContain('Rebill from hour 28 to 30');
    fireEvent.change(slider, { target: { value: '2' } });
    expect(status.textContent).toContain('Approval · 1 of 1 at hour 6');
    expect(status.textContent).toContain('Pickup by 72 h · 0 of 1');
    expect(status.textContent).toContain('64 h after payment');
    fireEvent.change(slider, { target: { value: '66' } });
    expect(status.textContent).toContain('Still waiting at hour 72 · 0 h after payment');
  });

  it('counts a pickup at the cutoff, shows a late pickup and preserves one scale', () => {
    render(<AccessModel />);
    const slider = screen.getByRole('slider');
    const graph = screen.getByRole('img');
    const scale = graph.getAttribute('viewBox');
    const status = screen.getByRole('status');
    const pickup = screen.getByRole('checkbox', { name: /Confirm pickup/ });
    fireEvent.click(pickup);
    expect(status.textContent).toContain('Pickup at hour 42');
    for (const hours of [2, 52, 54, 56, 66]) {
      fireEvent.change(slider, { target: { value: String(hours) } });
      expect(status.textContent).toContain('Pickup at hour ' + (hours + 18));
      expect(status.textContent).toContain('Pickup by 72 h · ' + (hours <= 54 ? '1' : '0') + ' of 1');
      expect(graph.getAttribute('viewBox')).toBe(scale);
      expect(graph.getAttribute('aria-label')).toContain('Plan review from hour 4 to ' + (hours + 4));
    }
    expect(status.textContent).toContain('12 h late');
    fireEvent.click(pickup);
    expect(status.textContent).toContain('Still waiting at hour 72');
  });
});

describe('discharge handoff', () => {
  it.each(['lost', 'missing', 'confirmed'])('tests both closure rules and backup coverage for %s', event => {
    render(<SafetyModel />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Test event' }), { target: { value: event } });
    expect(screen.getByText(event === 'lost' ? 'Lost' : 'Arrived')).toBeTruthy();
    expect(screen.getByText(event === 'confirmed' ? 'Receipt' : 'No receipt')).toBeTruthy();
    const status = screen.getByRole('status');
    const rule = screen.getByRole('checkbox', { name: /Require receipt/ });
    const absent = screen.getByRole('checkbox', { name: /Coordinator absent/ });
    expect(status.textContent).toContain('Closed when sent');
    fireEvent.click(rule);
    if (event === 'confirmed') {
      expect(status.textContent).toContain('Closed on receipt');
      expect(status.textContent).toContain('Verify patient access separately');
    } else {
      expect(status.textContent).toContain('Open at 30 minutes');
      expect(status.textContent).toContain('on-duty coordinator escalates');
      expect(status.textContent).toContain(event === 'lost' ? 'Arrange a new handoff' : 'avoid a duplicate');
    }
    fireEvent.click(absent);
    expect(status.textContent).toContain(event === 'confirmed' ? 'pharmacy confirms receipt' : 'backup coordinator escalates');
    fireEvent.click(rule);
    expect(status.textContent).toContain('Closed when sent');
    if (event !== 'confirmed') expect(status.textContent).toContain('No task reaches the backup coordinator');
  });
});
