import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { PracticeWorkspace } from '../routes/practice';
import { fieldTerms } from './field-terms';
import { FieldLanguage } from './field-language';
import { careIds, carePath } from './study-path';
import { storageKey } from './progress';

afterEach(() => { cleanup(); localStorage.clear(); });

it.each(careIds)('explains every option and matches four different examples in %s without writing progress', id => {
  render(<FieldLanguage id={id} />);
  const toggle = screen.getByRole('button',{name:/key terms/});
  fireEvent.click(toggle);
  const terms = fieldTerms[id];
  expect(new Set(terms.map(t => t.term)).size).toBe(4);
  for (const entry of terms) {
    fireEvent.click(screen.getByRole('button',{name:entry.term}));
    expect(screen.getByText(entry.example)).toBeTruthy();
    expect(screen.getByText(entry.meaning,{exact:false})).toBeTruthy();
  }
  fireEvent.click(screen.getByText('match four examples'));
  const seen = new Set<string>();
  for (let n=0; n<4; n++) {
    const active=terms.find(entry=>screen.queryByText(entry.example))!;
    expect(active).toBeTruthy();
    seen.add(active.term);
    const other=terms.find(entry=>entry!==active)!;
    fireEvent.click(screen.getByRole('button',{name:other.term}));
    expect(screen.getByText(other.meaning,{exact:false})).toBeTruthy();
    expect(screen.queryByText(/next example|finish matching/)).toBeNull();
    fireEvent.click(screen.getByRole('button',{name:active.term}));
    expect(screen.getByText(active.meaning,{exact:false})).toBeTruthy();
    fireEvent.click(screen.getByText(n===3?'finish matching':'next example'));
  }
  expect(seen.size).toBe(4);
  expect(screen.getByText(/All four matched/)).toBeTruthy();
  fireEvent.click(screen.getByText('practice again'));
  fireEvent.click(screen.getByText('back to definitions'));
  expect(screen.queryByText(/All four matched/)).toBeNull();
  fireEvent.click(toggle);
  expect(screen.queryByText('match four examples')).toBeNull();
  expect(localStorage.length).toBe(0);
});

it('finds a case by its terminology and preserves a live numeric response while checking an example', () => {
  render(<MemoryRouter initialEntries={[carePath]}>
    <Routes><Route path="/practice/:caseId?" element={<PracticeWorkspace user="learner" />} /></Routes>
  </MemoryRouter>);
  fireEvent.change(screen.getByRole('searchbox'),{target:{value:'adherence threshold'}});
  fireEvent.click(screen.getByRole('link',{name:/do three 30-day fills/}));
  fireEvent.click(screen.getByText(/your turn/));
  const answer=screen.getByRole('textbox') as HTMLInputElement;
  fireEvent.change(answer,{target:{value:'70'}});
  const prior=localStorage.getItem(storageKey('learner'));
  fireEvent.click(screen.getByText('see worked example'));
  fireEvent.click(screen.getByText(/key terms/));
  const group=within(screen.getByRole('group',{name:'terms in this case'}));
  fireEvent.click(group.getByText('Coverage gap'));
  expect(screen.getByText(fieldTerms['mc-pdc'][2].example)).toBeTruthy();
  fireEvent.click(screen.getByText('hide example'));
  expect(screen.getByRole('textbox')).toBe(answer);
  expect(answer.value).toBe('70');
  expect(localStorage.getItem(storageKey('learner'))).toBe(prior);
});
