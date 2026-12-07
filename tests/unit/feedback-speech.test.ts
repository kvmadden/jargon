import { afterEach, describe, expect, it, vi } from 'vitest';
import { createFeedbackSpeech } from '@/features/feedback/speech';

interface SpeechResult {
  0: { transcript: string };
  isFinal: boolean;
}

interface SpeechEvent {
  results: SpeechResult[];
  resultIndex: number;
}

class FakeRecognition {
  static instances: FakeRecognition[] = [];
  static failStart = false;

  continuous = false;
  interimResults = true;
  lang = '';
  onresult: ((event: SpeechEvent) => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  started = 0;
  stopped = 0;

  constructor() {
    FakeRecognition.instances.push(this);
  }

  start() {
    this.started += 1;
    if (FakeRecognition.failStart) throw new Error('mic busy');
  }

  stop() {
    this.stopped += 1;
  }
}

class WebkitRecognition extends FakeRecognition {}

function speechWindow() {
  return window as unknown as {
    SpeechRecognition?: new () => FakeRecognition;
    webkitSpeechRecognition?: new () => FakeRecognition;
  };
}

function install(kind: 'none' | 'standard' | 'webkit' | 'both') {
  const host = speechWindow();
  delete host.SpeechRecognition;
  delete host.webkitSpeechRecognition;
  FakeRecognition.instances = [];
  FakeRecognition.failStart = false;
  if (kind === 'standard' || kind === 'both') host.SpeechRecognition = FakeRecognition;
  if (kind === 'webkit' || kind === 'both') host.webkitSpeechRecognition = WebkitRecognition;
}

afterEach(() => {
  install('none');
});

describe('createFeedbackSpeech', () => {
  it('stays idle when the browser has no speech recognition', () => {
    install('none');
    const onTranscript = vi.fn();
    const onListeningChange = vi.fn();
    const speech = createFeedbackSpeech(onTranscript, onListeningChange);

    expect(speech.supported).toBe(false);
    expect(speech.listening).toBe(false);
    speech.toggle();
    speech.stop();

    expect(speech.listening).toBe(false);
    expect(onTranscript).not.toHaveBeenCalled();
    expect(onListeningChange).toHaveBeenCalledTimes(1);
    expect(onListeningChange).toHaveBeenCalledWith(false);
  });

  it('uses SpeechRecognition ahead of the webkit prefix', () => {
    install('both');
    const speech = createFeedbackSpeech(vi.fn(), vi.fn());

    expect(speech.supported).toBe(true);
    speech.toggle();

    expect(FakeRecognition.instances).toHaveLength(1);
    expect(FakeRecognition.instances[0]).toBeInstanceOf(FakeRecognition);
    expect(FakeRecognition.instances[0]).not.toBeInstanceOf(WebkitRecognition);
  });

  it('falls back to webkitSpeechRecognition', () => {
    install('webkit');
    const speech = createFeedbackSpeech(vi.fn(), vi.fn());

    speech.toggle();

    expect(speech.supported).toBe(true);
    expect(FakeRecognition.instances[0]).toBeInstanceOf(WebkitRecognition);
  });

  it('starts a continuous English session and reports listening', () => {
    install('standard');
    const onListeningChange = vi.fn();
    const speech = createFeedbackSpeech(vi.fn(), onListeningChange);

    speech.toggle();
    const recognition = FakeRecognition.instances[0]!;

    expect(recognition.started).toBe(1);
    expect(recognition.continuous).toBe(true);
    expect(recognition.interimResults).toBe(false);
    expect(recognition.lang).toBe('en-US');
    expect(speech.listening).toBe(true);
    expect(onListeningChange).toHaveBeenCalledWith(true);
  });

  it('toggle while listening stops the current session', () => {
    install('standard');
    const onListeningChange = vi.fn();
    const speech = createFeedbackSpeech(vi.fn(), onListeningChange);

    speech.toggle();
    speech.toggle();

    expect(FakeRecognition.instances).toHaveLength(1);
    expect(FakeRecognition.instances[0]!.stopped).toBe(1);
    expect(speech.listening).toBe(false);
    expect(onListeningChange).toHaveBeenLastCalledWith(false);
  });

  it('a later toggle after stop opens a new recognizer', () => {
    install('standard');
    const speech = createFeedbackSpeech(vi.fn(), vi.fn());

    speech.toggle();
    speech.stop();
    speech.toggle();

    expect(FakeRecognition.instances).toHaveLength(2);
    expect(FakeRecognition.instances[1]!.started).toBe(1);
    expect(speech.listening).toBe(true);
  });

  it('emits only final slices from the current event, starting at resultIndex', () => {
    install('standard');
    const onTranscript = vi.fn();
    const speech = createFeedbackSpeech(onTranscript, vi.fn());
    speech.toggle();
    const recognition = FakeRecognition.instances[0]!;

    recognition.onresult?.({
      resultIndex: 1,
      results: [
        { 0: { transcript: 'ignore earlier' }, isFinal: true },
        { 0: { transcript: ' hello ' }, isFinal: true },
        { 0: { transcript: 'there' }, isFinal: false },
      ],
    });
    recognition.onresult?.({
      resultIndex: 0,
      results: [{ 0: { transcript: 'world' }, isFinal: true }],
    });

    expect(onTranscript.mock.calls.map((call) => call[0])).toEqual(['hello', 'world']);
    expect(speech.listening).toBe(true);
  });

  it('joins several final slices in one event and trims the whole string', () => {
    install('standard');
    const onTranscript = vi.fn();
    const speech = createFeedbackSpeech(onTranscript, vi.fn());
    speech.toggle();

    FakeRecognition.instances[0]!.onresult?.({
      resultIndex: 0,
      results: [
        { 0: { transcript: 'alpha' }, isFinal: true },
        { 0: { transcript: ' beta' }, isFinal: true },
      ],
    });

    expect(onTranscript).toHaveBeenCalledTimes(1);
    expect(onTranscript).toHaveBeenCalledWith('alpha beta');
  });

  it('drops an event whose final text is only whitespace', () => {
    install('standard');
    const onTranscript = vi.fn();
    const speech = createFeedbackSpeech(onTranscript, vi.fn());
    speech.toggle();

    FakeRecognition.instances[0]!.onresult?.({
      resultIndex: 0,
      results: [{ 0: { transcript: '   ' }, isFinal: true }],
    });

    expect(onTranscript).not.toHaveBeenCalled();
    expect(speech.listening).toBe(true);
  });

  it('clears listening when recognition ends or errors', () => {
    install('standard');
    const onListeningChange = vi.fn();
    const speech = createFeedbackSpeech(vi.fn(), onListeningChange);
    speech.toggle();
    const recognition = FakeRecognition.instances[0]!;

    recognition.onend?.();
    expect(speech.listening).toBe(false);
    expect(onListeningChange).toHaveBeenLastCalledWith(false);

    speech.toggle();
    FakeRecognition.instances[1]!.onerror?.();
    expect(speech.listening).toBe(false);
  });

  it('stays idle when start throws', () => {
    install('standard');
    FakeRecognition.failStart = true;
    const onListeningChange = vi.fn();
    const speech = createFeedbackSpeech(vi.fn(), onListeningChange);

    speech.toggle();

    expect(FakeRecognition.instances[0]!.started).toBe(1);
    expect(speech.listening).toBe(false);
    expect(onListeningChange).toHaveBeenLastCalledWith(false);
  });
});
