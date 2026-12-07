import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('html2canvas-pro', () => ({
  default: vi.fn(),
}));

import html2canvas from 'html2canvas-pro';
import { captureFeedbackScreenshot } from '@/features/feedback/capture';

const html2canvasMock = vi.mocked(html2canvas);

interface Shot {
  width: number;
  height: number;
  drawImage: ReturnType<typeof vi.fn>;
  toDataURL: ReturnType<typeof vi.fn>;
}

function installCanvas(sourceWidth: number, sourceHeight: number, toDataUrlImpl: Shot['toDataURL']): Shot {
  const drawImage = vi.fn();
  const toDataURL = toDataUrlImpl;
  const original = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag: string, options?: ElementCreationOptions) => {
    if (tag.toLowerCase() !== 'canvas') return original(tag, options);
    const canvas = original('canvas');
    canvas.getContext = (() => ({ drawImage })) as unknown as HTMLCanvasElement['getContext'];
    canvas.toDataURL = toDataURL as HTMLCanvasElement['toDataURL'];
    return canvas;
  });
  html2canvasMock.mockResolvedValue({ width: sourceWidth, height: sourceHeight } as HTMLCanvasElement);
  return { width: sourceWidth, height: sourceHeight, drawImage, toDataURL };
}

function lastOutputSize(drawImage: Shot['drawImage']): { width: number; height: number } {
  const call = drawImage.mock.calls.at(-1)!;
  return { width: call[3] as number, height: call[4] as number };
}

afterEach(() => {
  vi.restoreAllMocks();
  html2canvasMock.mockReset();
});

describe('captureFeedbackScreenshot', () => {
  it('returns null without capturing when document is missing', async () => {
    vi.stubGlobal('document', undefined);

    await expect(captureFeedbackScreenshot()).resolves.toBeNull();
    expect(html2canvasMock).not.toHaveBeenCalled();

    vi.unstubAllGlobals();
  });

  it('caps the capture scale at 1.25 and ignores the feedback chrome', async () => {
    installCanvas(800, 600, vi.fn(() => 'data:image/jpeg;base64,tiny'));
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 3 });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });

    await captureFeedbackScreenshot();

    const options = html2canvasMock.mock.calls[0]![1] as {
      scale: number;
      backgroundColor: string | null;
      logging: boolean;
      useCORS: boolean;
      width: number;
      height: number;
      ignoreElements: (element: Element) => boolean;
    };
    expect(html2canvasMock.mock.calls[0]![0]).toBe(document.documentElement);
    expect(options.scale).toBe(1.25);
    expect(options.backgroundColor).toBeNull();
    expect(options.logging).toBe(false);
    expect(options.useCORS).toBe(true);
    expect(options.width).toBe(390);
    expect(options.height).toBe(844);

    const chrome = document.createElement('div');
    chrome.setAttribute('data-feedback-ui', 'true');
    const page = document.createElement('p');
    expect(options.ignoreElements(chrome)).toBe(true);
    expect(options.ignoreElements(page)).toBe(false);
  });

  it('uses scale 1 when the device pixel ratio is missing or below the cap', async () => {
    installCanvas(100, 100, vi.fn(() => 'data:image/jpeg;base64,tiny'));
    Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: 0 });

    await captureFeedbackScreenshot();

    const options = html2canvasMock.mock.calls[0]![1] as { scale: number };
    expect(options.scale).toBe(1);
  });

  it('keeps shots at or under 1280 wide and scales height with them', async () => {
    const narrow = installCanvas(1280, 720, vi.fn(() => 'data:image/jpeg;base64,tiny'));
    await captureFeedbackScreenshot();
    expect(lastOutputSize(narrow.drawImage)).toEqual({ width: 1280, height: 720 });

    vi.restoreAllMocks();
    const wide = installCanvas(2560, 1440, vi.fn(() => 'data:image/jpeg;base64,tiny'));
    await captureFeedbackScreenshot();
    expect(lastOutputSize(wide.drawImage)).toEqual({ width: 1280, height: 720 });
    expect(wide.drawImage).toHaveBeenCalledWith(expect.objectContaining({ width: 2560 }), 0, 0, 1280, 720);
  });

  it('never writes a zero-pixel canvas when the source has no size', async () => {
    const shot = installCanvas(0, 0, vi.fn(() => 'data:image/jpeg;base64,tiny'));

    await captureFeedbackScreenshot();

    expect(lastOutputSize(shot.drawImage)).toEqual({ width: 1, height: 1 });
  });

  it('returns null when the output canvas has no 2d context', async () => {
    const original = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation((tag: string, options?: ElementCreationOptions) => {
      const element = original(tag, options);
      if (tag.toLowerCase() === 'canvas') {
        element.getContext = (() => null) as HTMLCanvasElement['getContext'];
      }
      return element;
    });
    html2canvasMock.mockResolvedValue({ width: 400, height: 300 } as HTMLCanvasElement);

    await expect(captureFeedbackScreenshot()).resolves.toBeNull();
  });

  it('returns the first jpeg that fits and stops lowering quality', async () => {
    const toDataURL = vi.fn(() => 'data:image/jpeg;base64,fits');
    installCanvas(400, 300, toDataURL);

    await expect(captureFeedbackScreenshot()).resolves.toBe('data:image/jpeg;base64,fits');
    expect(toDataURL).toHaveBeenCalledTimes(1);
    expect(toDataURL).toHaveBeenCalledWith('image/jpeg', 0.72);
  });

  it('steps through lower quality and then gives up when every jpeg is too large', async () => {
    const huge = 'x'.repeat(2_000_000);
    const toDataURL = vi.fn()
      .mockReturnValueOnce(huge)
      .mockReturnValueOnce('data:image/jpeg;base64,smaller');
    installCanvas(400, 300, toDataURL);

    await expect(captureFeedbackScreenshot()).resolves.toBe('data:image/jpeg;base64,smaller');
    expect(toDataURL.mock.calls.map((call) => call[1])).toEqual([0.72, 0.58]);

    vi.restoreAllMocks();
    const alwaysHuge = vi.fn(() => huge);
    installCanvas(400, 300, alwaysHuge);
    await expect(captureFeedbackScreenshot()).resolves.toBeNull();
    expect(alwaysHuge.mock.calls.map((call) => call[1])).toEqual([0.72, 0.58, 0.44]);
  });
});
