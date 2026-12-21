import { describe, it, expect, afterEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import Study from './Study';
import { courses, sections, studyTracks } from './catalog';
import { minutes, type Reading } from './reader';
import { type Track } from './packs';
import { readMark } from './saves';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
const renderLesson = (track: Track) =>
  render(
    <MemoryRouter initialEntries={['/practice?cert=' + track + '&mode=learn']}>
      <Study offline user="recall" />
    </MemoryRouter>,
  );
const hit = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const read = (card: Reading) => minutes([card]);

describe('recall without visual or verbal clues', () => {
  it('pairs every ordinary fact with one unique question and excludes optional practice from reading time', () => {
    const questions = new Set<string>();
    for (const track of studyTracks) {
      const chapter = courses[track].chapters;
      expect(chapter.length).toBeGreaterThan(0);
      for (const { card } of sections[track]) {
        if (track === 'AIGP' && ['label', 'the-numbers', 'measure'].includes(card.id)) continue;
        for (const [term, meaning, prompt] of card.facts) {
          expect(prompt, track + '/' + card.id + ': ' + term).toMatch(/\?/);
          expect(questions.has(prompt!)).toBe(false);
          expect(meaning).not.toEqual(prompt);
          questions.add(prompt!);
        }
        expect(read(card)).toEqual(read({ ...card, facts: card.facts.map(([a, b]) => [a, b]) }));
      }
    }
    expect(questions.size).toBeGreaterThanOrEqual(322);
  });

  it('uses just one set of domain controls and tests the selected domain first without displaying a percentage', () => {
    const { container } = renderLesson('PMP');
    const chart = screen.getByRole('figure');
    const process = within(chart).getByRole('button', { name: /Process/ });
    expect(screen.getAllByRole('button', { name: /Process/ })).toHaveLength(1);
    fireEvent.click(process);
    const prior = readMark('recall', 'PMP');
    const start = screen.getByRole('button', { name: /^Test yourself$/ });
    fireEvent.click(start);
    expect(screen.queryByRole('figure')).toBeNull();
    expect(
      screen.queryByRole('button', { name: /hear the lesson|contents|previous|show all|next page/i }),
    ).toBeNull();
    expect(container.querySelector('.lr-page')).not.toBeVisible();
    const check = screen.getByRole('region', { name: 'Self-test' });
    expect(check).not.toHaveTextContent('%');
    expect(screen.getByRole('heading', { name: /procurement and scheduling/ })).toHaveFocus();
    hit(/^Show answer$/);
    expect(check).toHaveTextContent('Process · 41%');
    expect(check).toHaveTextContent('Integrated plans');
    hit(/^Next question$/);
    expect(check).not.toHaveTextContent('%');
    expect(check).not.toHaveTextContent('Integrated plans');
    hit(/^Show answer$/);
    expect(check).toHaveTextContent('Business Environment · 26%');
    hit(/^Next question$/);
    hit(/^Show answer$/);
    expect(check).toHaveTextContent('People · 33%');
    hit(/^Finish$/);
    expect(start).toHaveFocus();
    expect(screen.getByRole('figure')).toBeVisible();
    expect(process).toHaveAttribute('aria-pressed', 'true');
    expect(readMark('recall', 'PMP')).toEqual(prior);
  });
  it('keeps the changed diagram, expanded answers and current place when leaving a check early', () => {
    const { container } = renderLesson('CPHQ');
    const range = screen.getByRole('slider');
    fireEvent.change(range, { target: { value: '5' } });
    hit(/^Show all$/);
    const opened = container.querySelectorAll('.lr-fact p').length;
    expect(opened).toBeGreaterThan(1);
    hit(/^Test yourself$/);
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.queryByRole('button', { name: /Start at/i })).toBeNull();
    hit(/^Back to lesson$/);
    expect(screen.getByRole('slider')).toHaveValue('5');
    expect(container.querySelectorAll('.lr-fact p')).toHaveLength(opened);
    hit(/^Test yourself$/);
    hit(/^Show answer$/);
    fireEvent.keyDown(screen.getByRole('region', { name: 'Self-test' }), { key: 'Escape' });
    expect(screen.getByRole('slider')).toBeVisible();
    hit(/^Test yourself$/);
    expect(screen.queryByRole('button', { name: /Next question/ })).toBeNull();
  });
});
