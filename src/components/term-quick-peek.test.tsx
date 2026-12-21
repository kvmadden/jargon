import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TermQuickPeek } from './term-quick-peek';

const lookup = vi.hoisted(() => vi.fn());

// Keep all network results synthetic. The component should remain dismissible
// while a request is pending, and allow a deliberate retry when it fails.
vi.mock('../lib/supabase', () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: lookup }),
      }),
    }),
  },
}));

beforeEach(() => {
  lookup.mockReset();
  lookup.mockImplementation(() => new Promise(() => {}));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('TermQuickPeek', () => {
  it('keeps a real close target and masks long text behind the sticky header', () => {
    const onClose = vi.fn();
    render(
      <TermQuickPeek termId="term-1" onClose={onClose} onSeeFull={vi.fn()} />,
    );

    const dialog = screen.getByRole('dialog', { name: 'term quick peek' });
    expect(dialog).toHaveClass('max-h-[calc(100dvh-1rem)]', 'overflow-y-auto', 'overscroll-contain');
    expect(dialog).not.toHaveClass('p-4', 'sm:p-6');

    const close = screen.getByRole('button', { name: 'close term preview' });
    expect(close).toHaveClass('h-12', 'w-16');
    expect(close.parentElement).toHaveClass('sticky', 'top-0', 'z-10', 'bg-surface-card-hi');
    expect(close.querySelector('span')).toHaveClass('h-1', 'w-12');

    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('explains slow loading after two seconds without aborting the original request', () => {
    vi.useFakeTimers();
    render(
      <TermQuickPeek termId="term-slow" onClose={vi.fn()} onSeeFull={vi.fn()} />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('loading…');
    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.getByRole('status')).toHaveTextContent('still trying to load that term…');
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  it('announces an asynchronously loaded definition after dialog focus', async () => {
    lookup.mockResolvedValue({
      data: {
        id: 'term-demo',
        term: 'rebase',
        path: 'git-cli',
        one_line_definition: 'moves commits onto a new base',
      },
      error: null,
    });
    const { container } = render(
      <TermQuickPeek termId="term-demo" onClose={vi.fn()} onSeeFull={vi.fn()} />,
    );

    const loadingDialog = screen.getByRole('dialog', { name: 'term quick peek' });
    expect(loadingDialog).toHaveFocus();
    expect(loadingDialog).not.toHaveAttribute('aria-describedby');
    const announcement = container.querySelector('[aria-live="polite"][aria-atomic="true"]');
    expect(announcement).toBeInTheDocument();
    expect(announcement?.textContent?.trim()).toBe('');

    const dialog = await screen.findByRole('dialog', { name: 'quick peek: rebase' });
    expect(dialog).toHaveAccessibleDescription('moves commits onto a new base');
    expect(announcement?.textContent?.trim()).toBe('rebase: moves commits onto a new base');
    expect(screen.getByText('moves commits onto a new base').id)
      .toBe(dialog.getAttribute('aria-describedby'));
  });

  it('offers retry and a visible close action after lookup failure', async () => {
    lookup.mockResolvedValue({ data: null, error: { message: 'upstream unavailable' } });
    const onClose = vi.fn();
    render(
      <TermQuickPeek termId="term-error" onClose={onClose} onSeeFull={vi.fn()} />,
    );

    // Plain words on screen. The service's own message stays out of sight.
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("couldn't load that term. check your connection and try again.");
    expect(alert).not.toHaveTextContent(/upstream unavailable/);
    const retry = screen.getByRole('button', { name: 'try again' });
    const dismiss = screen.getByRole('button', { name: 'close preview' });
    expect(retry).toHaveClass('min-h-[44px]');
    expect(dismiss).toHaveClass('min-h-[44px]');

    fireEvent.click(retry);
    await waitFor(() => expect(lookup).toHaveBeenCalledTimes(2));
    expect(await screen.findByRole('alert')).toBeVisible();

    // Retry unmounts and recreates the error controls; query the fresh button.
    fireEvent.click(screen.getByRole('button', { name: 'close preview' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
  it('keeps focus in the quick peek when the Retry button disappears', async () => {
    let finishRetry: ((result: unknown) => void) | undefined;
    lookup.mockResolvedValueOnce({ data: null, error: { message: 'temporarily unavailable' } });
    lookup.mockImplementationOnce(() => new Promise((resolve) => {
      finishRetry = resolve;
    }));
    render(
      <TermQuickPeek termId="term-retry" onClose={vi.fn()} onSeeFull={vi.fn()} />,
    );

    const dialog = screen.getByRole('dialog', { name: 'term quick peek' });
    const retry = await screen.findByRole('button', { name: 'try again' });
    retry.focus();
    expect(retry).toHaveFocus();

    fireEvent.click(retry);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('loading…'));
    expect(screen.queryByRole('button', { name: 'try again' })).not.toBeInTheDocument();
    expect(dialog).toHaveFocus();

    await act(async () => {
      finishRetry?.({
        data: {
          id: 'term-retry',
          term: 'rebase',
          path: 'git-cli',
          one_line_definition: 'moves commits onto a new base',
        },
        error: null,
      });
    });
    const loaded = await screen.findByRole('dialog', { name: 'quick peek: rebase' });
    expect(loaded.contains(document.activeElement)).toBe(true);
    expect(loaded).toHaveAccessibleDescription('moves commits onto a new base');
  });

  it('moves focus before a retry removes its button and leaves the persistent close control alone', async () => {
    const atLookup: (Element | null)[] = [];
    lookup.mockImplementation(async () => {
      atLookup.push(document.activeElement);
      return { data: null, error: { message: 'offline' } };
    });
    render(<TermQuickPeek termId="term-offline" onClose={vi.fn()} onSeeFull={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    const close = screen.getByRole('button', { name: 'close term preview' });
    const retry = await screen.findByRole('button', { name: 'try again' });
    retry.focus();
    fireEvent.click(retry);
    const again = await screen.findByRole('button', { name: 'try again' });
    expect(atLookup[1]).toBe(dialog);
    expect(dialog).toHaveFocus();

    // A pointer activation may leave focus on the permanent close grip.
    close.focus();
    fireEvent.click(again);
    await screen.findByRole('alert');
    expect(atLookup[2]).toBe(close);
    expect(close).toHaveFocus();
  });
});
