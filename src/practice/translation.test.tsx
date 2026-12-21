import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, cleanup, render, screen, waitFor } from '@testing-library/react';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { SupabaseClient } from '@supabase/supabase-js';
import { EXAMPLE_LESSONS } from './analytics/example-lessons';
import { examples } from './analytics/examples';
import { createLessonQuestionAnswerer } from '../lib/lesson-question-answerer';
import { archiveLessonQuestion, lessonQuestionInbox, type LessonQuestionAnswerer } from '../lib/lesson-question-service';
import { cases } from './catalog';
import { matchingCases } from './CaseMatches';
import { explain, lenses, pastExplanations } from './translation';
import { ExplainExample, ExplainTerm } from './ExplainTerm';
import { Round } from './range/WordPractice';

// The UI loads the client on demand. Bind that dependency before any import
// can cache a different client, including in a parallel production build.
const client = vi.hoisted(() => ({
  getSession:vi.fn(),
  invoke:vi.fn(),
}));
vi.mock('../lib/supabase',()=>({supabase:{
  auth:{getSession:client.getSession}, functions:{invoke:client.invoke},
}}));

function chartSession(online:boolean,owner:string|null) {
  vi.spyOn(navigator,'onLine','get').mockReturnValue(online);
  client.getSession.mockResolvedValue({data:{session:owner?{user:{id:owner}}:null}});
  client.invoke.mockResolvedValue({data:{ok:true,answer:'Check the limits for this audit size.'},error:null});
}

const subject = { id:'demo-id', label:'run chart', meaning:'private test payload', example:'private work example' };
const row = { id:subject.id, term:subject.label, one_line_definition:subject.meaning, example_in_sentence:subject.example };
const reply = {answer:'Read the pattern over time.', provenance:'generated' as const};
afterEach(()=>{ cleanup(); vi.restoreAllMocks(); client.getSession.mockReset(); client.invoke.mockReset(); localStorage.clear(); });

describe('translation inside practice', () => {
  // The public export omits the functions directory altogether. A static
  // import would stop Vite collecting even the client-only tests there.
  const edge = resolve(__dirname, '../../supabase/functions/answer-lesson-question');
  it.skipIf(!existsSync(resolve(edge, 'index.ts')))('keeps every case source and every prompt in sync with the server', async () => {
    const { CASE_LESSONS, caseQuestions } = await import(/* @vite-ignore */ resolve(edge, 'case-lessons.ts'));
    const backend = await import(/* @vite-ignore */ resolve(edge, 'example-lessons.ts'));
    expect(backend.EXAMPLE_LESSONS).toEqual(EXAMPLE_LESSONS);
    expect(caseQuestions).toEqual(lenses.map(l=>l[1]));
    const byId = (a:{id:string},b:{id:string})=>a.id.localeCompare(b.id);
    expect([...CASE_LESSONS].sort(byId)).toEqual(cases.map(({id,title,concept,example,takeaway})=>
      ({id,title,concept,example,takeaway})).sort(byId));
  });

  it('pairs every chart with a separate lesson and a real parent in the practice catalog', () => {
    const all = new Set(cases.map(c => c.id));
    expect(EXAMPLE_LESSONS.map(({id,title})=>[id,title])).toEqual(examples.map(e=>['example-' + e.id,e.title]));
    expect(new Set(EXAMPLE_LESSONS.map(e=>e.id)).size).toBe(examples.length);
    for (const item of EXAMPLE_LESSONS) {
      expect(all.has(item.id.slice(8))).toBe(true);
      expect(all.has(item.id)).toBe(false);
      expect(item.concept && item.example && item.takeaway).toBeTruthy();
    }
  });

  it('keeps worked statistical examples aligned with independently calculated results', () => {
    const lesson = (id: string) => EXAMPLE_LESSONS.find(e => e.id === 'example-' + id)!;
    const chart = lesson('methods-dpmo');
    for (const reading of ['p = 3/10 = 30%', 'np = 3', 'c = 6', 'u = 6/10 = 0.6']) {
      expect(chart.example).toContain(reading);
    }
    const limits = lesson('exam-six-sigma');
    for (const n of [100, 500]) {
      const width = 300 * Math.sqrt(0.1 * 0.9 / n);
      expect(limits.example).toContain(Math.round(10-width) + '% to ' + Math.round(10+width) + '%');
    }
    expect(limits.concept).toContain('lower control limit (LCL)');
    expect(limits.concept).toContain('upper control limit (UCL)');
    const waits = [4,5,5,6,10];
    const mean = waits.reduce((s,v)=>s+v,0) / waits.length;
    const sd = Math.sqrt(waits.reduce((s,v)=>s+(v-mean)**2,0) / (waits.length - 1));
    expect(lesson('depth-anova').example).toContain(sd.toFixed(2) + ' minutes');
    expect(lesson('variant-null').example).toContain([1.2 - 1.96 * 0.5, 1.2 + 1.96 * 0.5].map(v=>v.toFixed(2)).join(' to '));
    expect(lesson('exam-biostats').example).toContain(Math.round(90 * 100 / (90 + 180)) + '%');
    expect(lesson('methods-measurement').example).toContain(((0.9-0.5)/(1-0.5)).toFixed(2));
    expect(lesson('mc-equity').example).toContain((0.85 * 180 + 0.45 * 20) / 2 + '%');
    for (const design of ['cohort','case-control','cross-sectional','interrupted time series']) {
      expect(lesson('variant-case-control').concept).toContain(design);
    }
  });

  it('uses only a fixed example key, a preset and card mode, independently of the parent cache', async () => {
    const invoke = vi.fn(async (..._args:unknown[])=>({data:{ok:true,answer:'Chart lesson only.'},error:null}));
    const connect = async () => createLessonQuestionAnswerer({ functions: {invoke} } as unknown as SupabaseClient);
    await explain('a',{ ...subject, id:'case:methods-dpmo' },0, async () => async () => reply);
    const chart = { ...subject, id:'case:example-methods-dpmo' };
    await explain('a', chart, 0, connect);
    await explain('a', chart, 0, connect);
    expect(invoke.mock.calls).toHaveLength(1);
    expect((invoke.mock.calls[0][1] as {body:unknown}).body).toEqual({
      case_id:'example-methods-dpmo', question:lenses[0][1], cardMode:'learn',
    });
    expect(pastExplanations('a',chart.id)[0].text).toBe('Chart lesson only.');
    expect(pastExplanations('a','case:methods-dpmo')[0].text).toBe(reply.answer);
    expect(pastExplanations('b',chart.id)).toEqual([]);
    const view = render(<ExplainExample id="methods-dpmo" user="a"/>);
    fireEvent.click(screen.getByText('revisit the AI explanation for this example'));
    expect(await screen.findByText('Chart lesson only.')).toBeTruthy();
    view.rerender(<ExplainExample id="methods-dpmo" user="offline"/>);
    fireEvent.click(screen.getByText('how this example works'));
    expect(await screen.findByText(/0.6 errors per order/)).toBeTruthy();
    expect(screen.queryByText('Chart lesson only.')).toBeNull();
    expect(screen.queryByText('plain english')).toBeNull();
    view.rerender(<ExplainExample id="unknown" user="a"/>);
    expect(view.container.childElementCount).toBe(0);
    view.rerender(<ExplainExample id="methods-dpmo"/>);
    expect(view.container.childElementCount).toBe(0);
  });

  it('leaves the selected angle alone when other tabs change unrelated settings', async () => {
    await explain('a',subject,0,async()=>async()=>reply);
    await explain('a',subject,1,async()=>async()=>({ ...reply, answer:'Steps only.' }));
    render(<ExplainTerm term={row} user="a"/>);
    fireEvent.click(screen.getByText('revisit your AI explanation'));
    fireEvent.click(await screen.findByRole('button',{name:/plain english/}));
    act(()=>{ window.dispatchEvent(new StorageEvent('storage', {key:'another-setting'})); });
    expect(screen.getByText(reply.answer)).toBeTruthy();
    expect(screen.queryByText('Steps only.')).toBeNull();
  });

  it('only requests a chart explanation when an authenticated learner chooses an angle', async () => {
    chartSession(true,'a');
    const {invoke}=client;
    render(<ExplainExample id="exam-six-sigma" user="a"/>);
    fireEvent.click(screen.getByText('explain this example with AI'));
    const choose = await screen.findByRole('button',{name:'walk me through it'});
    expect(invoke).not.toHaveBeenCalled();
    fireEvent.click(choose);
    expect(await screen.findByText('Check the limits for this audit size.')).toBeTruthy();
    expect(invoke).toHaveBeenCalledTimes(1);
    expect((invoke.mock.calls[0][1] as {body:unknown}).body).toEqual({
      case_id:'example-exam-six-sigma', question:lenses[1][1], cardMode:'learn',
    });
  });

  it.each([
    {online:false,owner:'a',reason:'offline'},
    {online:true,owner:null,reason:'signed out'},
    {online:true,owner:'b',reason:'a different learner'},
  ])('keeps the source lesson available without invoking AI when $reason',async({online,owner})=>{
    chartSession(online,owner);
    render(<ExplainExample id="exam-six-sigma" user="a"/>);
    fireEvent.click(screen.getByText('explain this example with AI'));
    fireEvent.click(await screen.findByRole('button',{name:'walk me through it'}));
    expect(await screen.findByText('AI is unavailable. You can still use the original lesson.')).toBeTruthy();
    expect(screen.getByText('upper and lower control limits')).toBeTruthy();
    expect(client.invoke).not.toHaveBeenCalled();
    expect(pastExplanations('a','case:example-exam-six-sigma')).toEqual([]);
  });

  it('transmits only a preset, the lesson key and the card mode for a term or case', async () => {
    const invoke = vi.fn(async (..._args:unknown[])=>({data:{ok:true,answer:reply.answer},error:null}));
    const connect = async () => createLessonQuestionAnswerer({ functions: {invoke} } as unknown as SupabaseClient);
    await explain('a', subject, 0, connect);
    await explain('a', {...subject,id:'case:coverage'}, 1, connect);
    expect(invoke.mock.calls.map(c=>(c[1] as {body:unknown}).body)).toEqual([
      {term_id:subject.id, question:lenses[0][1],cardMode:'learn'},
      {case_id:'coverage', question:lenses[1][1],cardMode:'learn'},
    ]);
    expect(JSON.stringify(invoke.mock.calls)).not.toContain('private');
  });

  it('saves a question immediately, coalesces taps, reuses the result, and separates accounts', async () => {
    let release!:()=>void;
    const wait = new Promise<void>(ok => { release = ok; });
    const ask = vi.fn(async () => {await wait;return reply;});
    const connect = async () => ask;
    const one = explain('a',subject,1,connect);
    const two = explain('a',subject,1,connect);
    expect(one).toBe(two);
    await waitFor(()=>expect(ask).toHaveBeenCalledTimes(1));
    expect(lessonQuestionInbox('a')[0].status).toBe('queued');
    release();
    expect((await one).text).toBe(reply.answer);
    expect((await explain('a',subject,1,connect)).saved).toBe(true);
    expect(ask).toHaveBeenCalledTimes(1);
    expect(pastExplanations('b',subject.id)).toEqual([]);
    expect(pastExplanations('a',subject.id)[0].lens).toBe(1);
  });

  it('keeps failed questions retryable and never reopens archived results', async () => {
    const fail: LessonQuestionAnswerer = async () => null;
    expect((await explain('a',subject,0,async()=>fail)).status).toBe('queued');
    expect((await explain('a',subject,0,async()=>async()=>reply)).text).toBe(reply.answer);
    expect(lessonQuestionInbox('a')).toHaveLength(1);
    archiveLessonQuestion(lessonQuestionInbox('a')[0].id,'a');
    expect(pastExplanations('a',subject.id)).toHaveLength(0);
  });

  it('does not claim to save in a blocked browser and makes no AI call in offline practice', async () => {
    vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('private')});
    const connect = vi.fn(async()=>async()=>reply);
    expect((await explain('offline',subject,2,connect)).status).toBe('unavailable');
    expect(connect).not.toHaveBeenCalled();
    expect(await explain('a',subject,2,connect)).toMatchObject({saved:false,status:'ready'});
  });

  it('keeps saved answers hidden until opened, with a local rehearsal and an original', async () => {
    await explain('a',subject,0,async()=>async()=>reply);
    const view = render(<ExplainTerm term={row} user="a"/>);
    expect(screen.queryByText(reply.answer)).toBeNull();
    fireEvent.click(screen.getByText('revisit your AI explanation'));
    expect(await screen.findByText(reply.answer)).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'try saying it yourself'}));
    expect(screen.queryByText(reply.answer)).toBeNull();
    fireEvent.click(screen.getByRole('button',{name:'compare with the lesson'}));
    expect(screen.getByText(reply.answer)).toBeTruthy();
    view.rerender(<ExplainTerm term={row} user="b"/>);
    expect(screen.queryByText(reply.answer)).toBeNull();
  });

  it('reveals the translator only after a committed answer and ends a planned set', () => {
    const complete=vi.fn();
    render(<Round user="a" words={[{...row,id:'pbm-pdc'}]} complete={complete}/>);
    expect(screen.queryByText('explain with AI')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(screen.getByText('explain with AI')).toBeTruthy();
    fireEvent.click(screen.getByRole('button',{name:'finish set →'}));
    expect(complete).toHaveBeenCalledWith(['pbm-pdc']);
  });

  it('matches public case IDs without echoing the source text or matching inside words', () => {
    const hits=matchingCases('internal draft. PDSA after the RCA. LCL, UCL and p-chart behavior.');
    expect(hits.map(h=>h.id)).toEqual(['improvement','methods-fmea','exam-six-sigma','methods-dpmo']);
    expect(JSON.stringify(hits)).not.toContain('internal');
    expect(matchingCases('the shift was fine. CI/CD is a build pipeline.')).not.toContainEqual(expect.objectContaining({id:'variant-null'}));
    expect(matchingCases('NUCLEAR shift in the median')).toEqual([]);
  });
});
