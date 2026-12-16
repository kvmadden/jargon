import { cleanup, screen, fireEvent, render, within } from '@testing-library/react';
import { expect, describe, it, afterEach, vi } from 'vitest';
import { question, scenarios } from './questions';
import { attempts, chooseTopic, domainSummary, readHistory, record, saveHistory, topics, variants, type History } from './sequence';
import MixedPractice from './MixedPractice';
import { AnotherCase } from './AnotherCase';
import { examples } from './examples';

afterEach(() => { cleanup(); vi.restoreAllMocks(); localStorage.clear(); });
const button = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

describe('mixed and focused questions', () => {
  it('has eight distinct decisions per topic and a stable key after moving the choices', () => {
    const prompts = new Set<string>();
    expect(topics.slice().sort()).toEqual(examples.map(item => item.kind).sort());
    for (const t of topics) {
      const items = scenarios(t);
      expect(items).toHaveLength(8);
      items.forEach(([prompt, choices, correct, why], index) => {
        expect(prompts.has(prompt)).toBe(false);
        prompts.add(prompt);
        expect(new Set(choices).size).toBe(4);
        expect(choices[correct]).toBeTruthy();
        expect(why.length).toBeGreaterThan(30);
        for (let pass = 0; pass < 4; pass++) {
          const q = question(t, index + pass * variants);
          expect(q.choices[q.correct]).toBe(choices[correct]);
          expect(q.prompt).toBe(prompt);
        }
      });
    }
    expect(prompts.size).toBe(168);
  });

  it('keeps offering new material to a learner who keeps missing and caps the first-try count', () => {
    let h: History = {};
    const unique = new Set<string>();
    for (let i = 0; i < 168; i++) {
      const t = chooseTopic(h);
      unique.add(question(t, h[t]?.count ?? 0).prompt);
      h = record(h, t, false, false);
    }
    expect(unique.size).toBe(168);
    const before = domainSummary(h);
    expect(before).toHaveLength(7);
    expect(before.every(d => d.seen === d.total && d.right === 0)).toBe(true);
    h = record(h, 'orders', true, false);
    expect(domainSummary(h)[3].right).toBe(0);
    expect(h.orders?.revisit).toBe(false);
  });

  it('delays a miss and a lucky guess, then gives a fresh question', () => {
    for (const guessed of [true, false]) {
      let h = record({}, 'orders', guessed, guessed);
      for (let i = 0; i < 2; i++) {
        const next = chooseTopic(h);
        expect(next).not.toBe('orders');
        h = record(h, next, true, false);
      }
      expect(chooseTopic(h)).toBe('orders');
      expect(question('orders', h.orders!.count).prompt).not.toBe(question('orders', 0).prompt);
    }
  });

  it('links a miss to a manipulable example and keeps feedback until advancing', () => {
    render(<MixedPractice user="one" />);
    expect(screen.queryByText(/u divides all omissions/)).toBeNull();
    button('np');
    expect(readHistory('one').orders?.revisit).toBe(true);
    button(/try it visually/);
    button(/^order 5,/);
    expect(screen.getByText(/u divides all omissions/)).toBeTruthy();
    button('next question →');
    expect(screen.getByText(question('reach', 0).prompt)).toBeTruthy();
    expect(readHistory('two')).toEqual({});
    expect(localStorage.length).toBe(1);
    expect(localStorage.getItem(localStorage.key(0)!)!).not.toContain('omission');
  });

  it('shares the topic cursor across mixed questions and an example without double counting', () => {
    render(<MixedPractice user="one"/>);
    fireEvent.click(screen.getByRole('checkbox'));
    button('u');
    expect(readHistory('one').orders).toMatchObject({ count: 1, right: 1, revisit: true });
    cleanup();
    render(<AnotherCase user="one" topic="orders" />);
    fireEvent.click(screen.getByText('try a different case'));
    const q = question('orders', 1);
    expect(screen.getByText(q.prompt)).toBeTruthy();
    button(q.choices[q.correct]);
    button(q.choices[(q.correct + 1) % 4]);
    expect(readHistory('one').orders).toMatchObject({ count: 2, right: 2, revisit: false });
    button('one more like this');
    expect(screen.getByText(question('orders', 2).prompt)).toBeTruthy();
  });

  it('survives malformed or blocked storage and leaves feedback functional', () => {
    saveHistory('one', record({}, 'orders', false, false));
    localStorage.setItem(localStorage.key(0)!, '{"orders":{"last":88,"count":1,"right":0,"revisit":true}}');
    expect(readHistory('one')).toEqual({});
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('unavailable'); });
    render(<MixedPractice user="one"/>);
    const region = within(screen.getByRole('region', { name: 'mixed CPHQ practice' }));
    fireEvent.click(region.getByRole('button', { name: 'p' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    button('one more like this');
    expect(screen.getByText(question('orders', 1).prompt)).toBeTruthy();
    expect(attempts(readHistory('one'))).toBe(0);
  });
});
