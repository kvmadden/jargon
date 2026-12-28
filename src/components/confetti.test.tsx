import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { Confetti } from './confetti';

function makeMockCanvas2d() {
  return {
    scale: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    restore: vi.fn(),
    globalAlpha: 1,
    fillStyle: '',
  };
}

describe('Confetti', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('mounts canvas and requests 2d context when active without emitting canvas errors', () => {
    const mockCtx = makeMockCanvas2d();
    const getContextSpy = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation((contextId: string) =>
        contextId === '2d' ? (mockCtx as unknown as CanvasRenderingContext2D) : null,
      );

    const { container, unmount } = render(<Confetti active={true} count={6} durationMs={200} />);

    expect(container.querySelector('canvas')).not.toBeNull();
    expect(getContextSpy).toHaveBeenCalledWith('2d');
    expect(mockCtx.scale).toHaveBeenCalled();

    unmount();
    expect(mockCtx.clearRect).toHaveBeenCalled();
  });

  it('returns null when inactive', () => {
    const { container } = render(<Confetti active={false} />);
    expect(container.querySelector('canvas')).toBeNull();
  });
});
