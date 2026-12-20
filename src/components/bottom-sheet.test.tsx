import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BottomSheet } from './bottom-sheet';

describe('BottomSheet', () => {
  it('renders children when open is true and does not render when false', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <BottomSheet open={false} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    expect(screen.queryByText('Sheet Content')).not.toBeInTheDocument();

    rerender(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    expect(screen.getByText('Sheet Content')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Test Sheet' })).toBeInTheDocument();
  });

  it('triggers onClose when clicking the background overlay', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    // Click background overlay (the role="presentation" outer wrapper)
    const overlay = screen.getByRole('presentation');
    fireEvent.click(overlay);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not trigger onClose when clicking the content panel', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    const content = screen.getByText('Sheet Content');
    fireEvent.click(content);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('constrains a tall sheet to the viewport while keeping its actions reachable', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Tall Sheet">
        <div style={{ height: 1800 }}>Long explanation</div>
        <button type="button">Last action</button>
      </BottomSheet>
    );

    const dialog = screen.getByRole('dialog', { name: 'Tall Sheet' });
    // JSDOM cannot measure scroll geometry, so assert the actual Tailwind
    // overflow/viewport contract. Browser viewport acceptance is separate.
    expect(dialog).toHaveClass('max-h-[calc(100dvh-1rem)]', 'overflow-y-auto', 'overscroll-contain');
    expect(screen.getByRole('button', { name: 'Last action' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Last action' }));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('presentation'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('lets touch and keyboard users close the sheet without hitting the backdrop', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    const close = screen.getByRole('button', { name: 'close panel' });
    // The project spacing scale omits h-11, so the close target needs an explicit 44px.
    expect(close).toHaveClass('h-[44px]', 'w-16', 'sticky', 'top-0', 'z-10', 'bg-surface-card-hi');
    expect(screen.getByRole('dialog')).toHaveClass('overflow-y-auto');

    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('applies scroll lock to document.body when open, and restores it on unmount', () => {
    document.body.style.overflow = 'auto';
    const onClose = vi.fn();

    const { unmount } = render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <div>Sheet Content</div>
      </BottomSheet>
    );

    expect(document.body.style.overflow).toBe('hidden');

    unmount();

    expect(document.body.style.overflow).toBe('auto');
  });

  it('focuses the dialog container when opened and handles escape key', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open={true} onClose={onClose} ariaLabel="Test Sheet">
        <button type="button">Inside Button</button>
      </BottomSheet>
    );

    const dialog = screen.getByRole('dialog');
    expect(document.activeElement).toBe(dialog);

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
