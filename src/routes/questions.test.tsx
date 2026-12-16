import { act, fireEvent, render, screen } from '@testing-library/react';
import type { User } from '@supabase/supabase-js';
import { MemoryRouter, Route, Routes, useSearchParams } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Questions, { LessonQuestionsPanel } from './questions';
import { explain, lenses } from '../practice/translation';
import {
  LESSON_QUESTIONS_STORAGE_KEY,
  lessonQuestionInbox,
  submitLessonQuestion,
} from '../lib/lesson-question-service';
import { useUserStore } from '../stores/user-store';
import { supabase } from '../lib/supabase';
import { fetchAllTerms } from '../lib/data';
import type { TermRow } from '../lib/database.types';

vi.mock('../lib/supabase', () => ({ supabase: { functions: { invoke: vi.fn() } } }));
vi.mock('../lib/data', () => ({ fetchAllTerms: vi.fn() }));

const CONTEXT = {
  lessonId: 'lesson-123',
  sessionMode: 'lesson',
  pathId: 'dev-concepts',
  termId: 'dev-vite',
  term: 'Vite',
  cardMode: 'learn',
} as const;

describe('LessonQuestionsPanel', () => {
  beforeEach(() => {
    vi.mocked(supabase.functions.invoke).mockReset();
    vi.mocked(fetchAllTerms).mockReset();
    window.localStorage.removeItem(LESSON_QUESTIONS_STORAGE_KEY);
    useUserStore.setState({
      user: null,
      session: null,
      loading: false,
    });
  });

  afterEach(() => {
    window.localStorage.removeItem(LESSON_QUESTIONS_STORAGE_KEY);
    useUserStore.setState({
      user: null,
      session: null,
      loading: false,
    });
  });

  it('shows an honest empty state when nothing has been asked yet', () => {
    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} />
      </MemoryRouter>,
    );

    expect(screen.getByText(/no lesson questions yet/i)).toBeInTheDocument();
    expect(screen.getByLabelText('lesson question overview')).toHaveTextContent(/0\s*active/i);
  });

  it('shows queued and answered questions with honest counts', async () => {
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'How is Vite different from React?',
        context: CONTEXT,
      },
      { idFactory: () => 'queued-question' },
    );
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'What does API stand for?',
        context: { ...CONTEXT, termId: 'dev-api', term: 'API' },
      },
      {
        answerer: async () => ({
          answer: 'API stands for Application Programming Interface.',
        }),
        idFactory: () => 'answered-question',
      },
    );

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('lesson question overview')).toHaveTextContent(
      /2\s*active/i,
    );
    expect(screen.getByRole('button', { name: /queued 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /answered 1/i })).toBeInTheDocument();
    expect(screen.getByText('How is Vite different from React?')).toBeInTheDocument();
    expect(screen.getByText('API stands for Application Programming Interface.')).toBeInTheDocument();
  });

  it('uses a compact overview and status filters instead of loose metric cards', async () => {
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'How is Vite different from React?',
        context: CONTEXT,
      },
      { idFactory: () => 'queued-question' },
    );
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'What does API stand for?',
        context: { ...CONTEXT, termId: 'dev-api', term: 'API' },
      },
      {
        answerer: async () => ({
          answer: 'API stands for Application Programming Interface.',
        }),
        idFactory: () => 'answered-question',
      },
    );

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} />
      </MemoryRouter>,
    );

    expect(screen.getByLabelText('lesson question inbox')).toHaveClass(
      'lg:grid-cols-[minmax(0,1fr)_18rem]',
    );
    expect(screen.getByLabelText('lesson question overview')).toBeInTheDocument();
    expect(screen.getByLabelText('lesson question filters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /all 2/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: /queued 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /answered 1/i })).toBeInTheDocument();
  });

  it('filters the inbox by question status', async () => {
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'How is Vite different from React?',
        context: CONTEXT,
      },
      { idFactory: () => 'queued-question' },
    );
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'What does API stand for?',
        context: { ...CONTEXT, termId: 'dev-api', term: 'API' },
      },
      {
        answerer: async () => ({
          answer: 'API stands for Application Programming Interface.',
        }),
        idFactory: () => 'answered-question',
      },
    );

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /answered 1/i }));
    expect(screen.queryByText('How is Vite different from React?')).not.toBeInTheDocument();
    expect(screen.getByText('What does API stand for?')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /queued 1/i }));
    expect(screen.getByText('How is Vite different from React?')).toBeInTheDocument();
    expect(screen.queryByText('What does API stand for?')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /all 2/i }));
    expect(screen.getByText('How is Vite different from React?')).toBeInTheDocument();
    expect(screen.getByText('What does API stand for?')).toBeInTheDocument();
  });

  it('archives a question from the inbox without deleting the stored record', async () => {
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'What does a source map do?',
        context: { ...CONTEXT, termId: 'dev-source-map', term: 'source map' },
      },
      { idFactory: () => 'queued-question' },
    );

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /archive source map question/i }));

    expect(screen.queryByText('What does a source map do?')).not.toBeInTheDocument();
    expect(lessonQuestionInbox('curator')).toEqual([]);
    const stored = JSON.parse(window.localStorage.getItem(LESSON_QUESTIONS_STORAGE_KEY) ?? '[]');
    expect(stored[0]?.status).toBe('archived');
  });

  it('opens a term from a question card', async () => {
    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'How is Vite different from React?',
        context: CONTEXT,
      },
      { idFactory: () => 'queued-question' },
    );
    const onOpenTerm = vi.fn();

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={onOpenTerm} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('button', { name: /open Vite/i }));
    expect(onOpenTerm).toHaveBeenCalledWith('dev-vite');
  });

  it('allows answering a queued question directly from the panel', async () => {
    const mockAnswerer = vi.fn().mockResolvedValue({
      answer: 'Vite is a build tool and dev server.',
      lessonUpdateNotice: 'Explanation ready.',
    });

    await submitLessonQuestion(
      {
        userId: 'curator',
        question: 'What does Vite do?',
        context: CONTEXT,
      },
      { idFactory: () => 'queued-question-to-answer' },
    );

    render(
      <MemoryRouter>
        <LessonQuestionsPanel userId="curator" onOpenTerm={vi.fn()} answerer={mockAnswerer} />
      </MemoryRouter>,
    );

    const getAnswerBtn = screen.getByRole('button', { name: /get answer for Vite/i });
    expect(getAnswerBtn).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(getAnswerBtn);
    });

    expect(screen.getAllByText('answer ready')[0]).toBeInTheDocument();
    expect(screen.getByText('AI explanation')).toBeInTheDocument();
    expect(screen.getByText('Vite is a build tool and dev server.')).toBeInTheDocument();
  });

  it('keeps a failed retry queued even when the dictionary picker was never opened', async () => {
    vi.mocked(supabase.functions.invoke).mockRejectedValueOnce(new Error('offline'));
    await submitLessonQuestion({ userId: 'a', question: 'Why is this useful?', context: CONTEXT });
    render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', {name: 'get answer for Vite'}));
    expect(await screen.findByRole('status')).toHaveTextContent(/no AI answer/i);
    expect(lessonQuestionInbox('a')[0]).toMatchObject({status:'queued', answerMode:'queued'});
    expect(screen.getByRole('button', {name:'queued 1'})).toBeInTheDocument();
    expect(screen.queryByText(/Explanation based on your dictionary/)).not.toBeInTheDocument();
    expect(screen.queryByText('AI explanation')).not.toBeInTheDocument();
  });

  it('saves a new inbox question before its request and keeps it retryable when offline', async () => {
    vi.mocked(fetchAllTerms).mockResolvedValueOnce([{
      id: CONTEXT.termId, term: CONTEXT.term, path: CONTEXT.pathId, one_line_definition: 'A build tool.',
    } as TermRow]);
    const atRequest = vi.fn();
    const answerer = vi.fn(async () => {
      atRequest(lessonQuestionInbox('a')[0]?.status);
      return null;
    });
    render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} answerer={answerer} />);
    fireEvent.click(screen.getAllByRole('button', {name:'ask a question'})[0]);
    await screen.findByRole('option', {name: /Vite/});
    fireEvent.change(screen.getByLabelText('question'), {target: {value: 'How is this used?'}});
    fireEvent.click(screen.getByRole('button', {name: 'save question'}));
    expect(await screen.findByRole('status')).toHaveTextContent(/no AI answer/i);
    expect(answerer).toHaveBeenCalledTimes(1);
    expect(atRequest).toHaveBeenCalledWith('queued');
    expect(lessonQuestionInbox('a')).toHaveLength(1);
    expect(lessonQuestionInbox('a')[0]).toMatchObject({status:'queued', question:'How is this used?'});
    expect(screen.queryByText('A build tool.')).not.toBeInTheDocument();
  });

  it('identifies saved dictionary material and upgrades a single record after a successful retry', async () => {
    const input = { userId:'a', question:'When would I use it?', context:CONTEXT };
    await submitLessonQuestion(input, {
      answerer: async () => ({answer:'A build tool.', provenance:'dictionary'}),
    });
    const answerer = vi.fn(async () => ({answer:'Use it to run the app locally.'}));
    render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} answerer={answerer} />);
    expect(screen.getByText('saved dictionary definition')).toBeInTheDocument();
    expect(screen.queryByText('AI explanation')).not.toBeInTheDocument();
    expect(answerer).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', {name:'retry with AI for Vite'}));
    expect(await screen.findByText('AI explanation')).toBeInTheDocument();
    expect(lessonQuestionInbox('a')).toHaveLength(1);
    expect(lessonQuestionInbox('a')[0].answerMode).toBe('api');
  });

  it('treats an old empty dictionary reply as a pending question', async () => {
    await submitLessonQuestion({userId:'a', question:'Which tool?', context:CONTEXT}, {
      answerer: async () => ({answer:'For Vite: Explanation based on your dictionary definition.', provenance:'dictionary'}),
    });
    render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} />);
    expect(screen.getByRole('button',{name:'queued 1'})).toBeInTheDocument();
    expect(screen.queryByText(/Explanation based on/)).not.toBeInTheDocument();
    expect(screen.getByRole('button',{name:'get answer for Vite'})).toBeInTheDocument();
  });

  it('opens the matching practice case from a saved case explanation', async () => {
    useUserStore.setState({ user: { id:'a' } as User, session:null, loading:false });
    await submitLessonQuestion({
      userId:'a', question:'What does this measure?', context:{...CONTEXT,termId:'case:mc-pdc', term:'PDC'},
    });
    render(<MemoryRouter initialEntries={['/questions']}><Routes>
      <Route path="/questions" element={<Questions />} />
      <Route path="/practice/mc-pdc" element={<p>worked case reopened</p>} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', {name:'open case for PDC'}));
    expect(await screen.findByText('worked case reopened')).toBeInTheDocument();
  });

  it('opens an example from its own inbox record with the chart selected', async () => {
    function Destination() {
      const [params] = useSearchParams();
      return <p>{params.get('example') === '1' ? 'chart opened' : 'case opened'}</p>;
    }
    useUserStore.setState({ user: { id:'a' } as User, session:null, loading:false });
    await submitLessonQuestion({
      userId:'a', question:lenses[0][1],
      context:{ ...CONTEXT, lessonId:'explain-v1', termId:'case:example-methods-dpmo', term:'attribute charts' },
    });
    render(<MemoryRouter initialEntries={['/questions']}><Routes>
      <Route path="/questions" element={<Questions />} />
      <Route path="/practice/methods-dpmo" element={<Destination />} />
    </Routes></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', {name:'open example for attribute charts'}));
    expect(await screen.findByText('chart opened')).toBeInTheDocument();
  });

  it('updates the inbox when an explanation finishes after leaving the chart', async () => {
    let release!:()=>void;
    const wait = new Promise<void>(done => {release = done;});
    const ask = vi.fn(async () => {
      await wait;
      return {answer:'Watch the audit size.',provenance:'generated' as const};
    });
    const task = explain('a',{id:'case:example-exam-six-sigma',label:'control limits',meaning:'test'},1,async()=>ask);
    render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} />);
    const busy = await screen.findByRole('button', {name:'answering… for control limits'});
    expect(busy.hasAttribute('disabled')).toBe(true);
    fireEvent.click(busy);
    await act(async () => {release(); await task;});
    expect(screen.getByText('Watch the audit size.')).toBeInTheDocument();
    expect(ask).toHaveBeenCalledTimes(1);
    expect(lessonQuestionInbox('a')).toHaveLength(1);
  });

  it('never moves a late answer to another user', async () => {
    await submitLessonQuestion({userId:'a',question:'First user question', context:CONTEXT});
    let finish!: (value: {answer:string}) => void;
    const answerer = () => new Promise<{answer:string}>(resolve => { finish = resolve; });
    const view = render(<LessonQuestionsPanel userId="a" onOpenTerm={vi.fn()} answerer={answerer} />);
    fireEvent.click(screen.getByRole('button',{name:'get answer for Vite'}));
    view.rerender(<LessonQuestionsPanel userId="b" onOpenTerm={vi.fn()} answerer={answerer} />);
    await act(async () => { finish({answer:'First user only'}); });
    expect(screen.queryByText(/First user/)).not.toBeInTheDocument();
    expect(lessonQuestionInbox('b')).toHaveLength(0);
  });

  it('renders the route inside main\'s plain page shell with a working back link', () => {
    useUserStore.setState({
      user: { id: 'curator' } as User,
      session: null,
      loading: false,
    });

    render(
      <MemoryRouter>
        <Questions />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'questions' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back to home/i })).toBeInTheDocument();
    expect(screen.getByText(/no lesson questions yet/i)).toBeInTheDocument();
  });

  it('renders nothing when no user is signed in', () => {
    useUserStore.setState({ user: null, session: null, loading: false });

    const { container } = render(
      <MemoryRouter>
        <Questions />
      </MemoryRouter>,
    );

    expect(container).toBeEmptyDOMElement();
  });
});

