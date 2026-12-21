import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { TabBar } from './tab-bar';
import { PLACES, activePlace, showsNavigation } from '../lib/app-chrome';
import { useUserStore } from '../stores/user-store';

function at(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <TabBar />
    </MemoryRouter>,
  );
}

describe('TabBar', () => {
  beforeEach(() => {
    useUserStore.setState({ user: { id: 'curator' } as any, session: null, loading: false });
  });

  it('leaves the lesson actions clear and restores navigation on the library and other practice routes', () => {
    for (const track of ['AIGP', 'CPHQ', 'CSPO', 'PMP']) {
      const { unmount } = at('/practice?cert=' + track + '&mode=learn');
      expect(screen.queryByRole('navigation', { name: 'main' })).toBeNull();
      unmount();
    }
    for (const set of ['check', 'diagnostic']) {
      const { unmount } = at('/practice?q=AIGP&set=' + set);
      expect(screen.queryByRole('navigation', { name: 'main' })).toBeNull();
      unmount();
    }
    for (const path of ['/practice?q=AIGP', '/practice?cert=all', '/practice?cert=AIGP', '/practice?mode=learn', '/practice?q=CPHQ']) {
      const { unmount } = at(path);
      expect(screen.getByRole('navigation', { name: 'main' })).toBeVisible();
      unmount();
    }
  });

  it('shows two places, the study action, then two places', () => {
    at('/home');
    const nav = screen.getByRole('navigation', { name: 'main' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/home', '/plan', '/study', '/words', '/profile']);
    expect(links[2]).toHaveAccessibleName('study now');
    expect(links[0]).toHaveAttribute('aria-current', 'page');
    expect(links[1]).not.toHaveAttribute('aria-current');
  });

  it('gives every tab a tap target of at least 44px', () => {
    at('/home');
    const links = within(screen.getByRole('navigation', { name: 'main' })).getAllByRole('link');
    for (const link of links) expect(link.className).toMatch(/min-h-\[56px\]|h-16/);
  });

  it('lights the place a deeper screen belongs to', () => {
    at('/term/git-stash');
    expect(screen.getByRole('link', { name: 'words' })).toHaveAttribute('aria-current', 'page');
  });

  it('stays out of a lesson, onboarding and the signed-out screens', () => {
    for (const path of ['/lesson', '/lesson/summary', '/crossword/git-cli', '/study', '/onboarding/goals', '/gift/accept', '/', '/atlas']) {
      const { unmount } = at(path);
      expect(screen.queryByRole('navigation', { name: 'main' })).toBeNull();
      unmount();
    }
  });

  it('shows nothing without a signed-in user', () => {
    useUserStore.setState({ user: null, session: null, loading: false });
    at('/home');
    expect(screen.queryByRole('navigation', { name: 'main' })).toBeNull();
  });
});

describe('places', () => {
  it('has four, split two and two around the study action', () => {
    expect(PLACES.map((p) => p.id)).toEqual(['today', 'plan', 'words', 'you']);
  });
  it('maps every signed-in screen with navigation to a place or to none on purpose', () => {
    expect(activePlace('/home')).toBe('today');
    expect(activePlace('/plan')).toBe('plan');
    expect(activePlace('/program/pl300-power-bi')).toBe('plan');
    expect(activePlace('/path/git-cli')).toBe('words');
    expect(activePlace('/settings')).toBe('you');
    expect(activePlace('/nowhere')).toBeNull();
    expect(showsNavigation('/nowhere')).toBe(true);
    expect(showsNavigation('/lesson')).toBe(false);
  });
});
