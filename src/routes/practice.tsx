import { ExplainCase } from '../practice/ExplainTerm';
import { pathCases, trackFor } from '../practice/range/paths';
import { PATH_META } from '../lib/database.types';
import { routeForName } from '../practice/range/links';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useUserStore } from '../stores/user-store';
import { guidedProgram } from '../lib/guided-programs';
import { cases, extensions, groups, interviewCases, interviewGroups, matches, weeks } from '../practice/catalog';
import { AscentPractice, CareSources } from '../practice/care-review';
import { carePath, interviewPath, isCareCase, isInterviewCase } from '../practice/study-path';
import { managedCareCases } from '../practice/managed-care';
import { PracticeBackup } from '../practice/backup';
import { RecallPractice } from '../practice/recall-practice';
import { dayLabel, dueDay, firstRecall } from '../practice/recall';
import { FieldLanguage } from '../practice/field-language';
import { OfficialPractice } from '../practice/analytics/OfficialPractice';
import { exampleForCase, exampleForTerm, exampleUrl, matchesExample } from '../practice/analytics/examples';
import { CphqOutline } from '../practice/cphq-outline';
import { learnPath } from '../practice/credentials/reader';
import { AigpStudy } from '../practice/aigp/AigpStudy';
import { IdentifierDecode } from '../practice/IdentifierDecode';
import { decodesForTrack } from '../practice/decoder';
import { fieldTerms } from '../practice/field-terms';
import { FieldDecision } from '../practice/field-decision';
import { QuickRehearsal } from '../practice/rehearsal';
import { AccessModel, SafetyModel } from '../practice/handoffs';
import { CoverageModel } from '../practice/coverage-model';
import { EquityModel, ValueModel } from '../practice/outcome-models';
import { ReachModel } from '../practice/reach-model';
import { ShiftModel } from '../practice/run-chart';
import { ChartModel, SafeguardModel } from '../practice/quality-models';
import { OutageModel, ProjectModel } from '../practice/time-models';
import { CapabilityModel } from '../practice/capability';
import { primary, quiet, Question } from '../practice/challenge';
import { PracticeResume } from '../practice/PracticeResume';
import { readConceptResume } from '../practice/range/conceptResume';
import { caseDraft, expireResponses } from '../practice/case-drafts';
import { Exhibit, ReturnModel, ScreenModel } from '../practice/evidence';
import { advance, fresh, markMiss, mergePractice, preferred, readPractice, savePractice } from '../practice/progress';
import type { Progress, RecordOfCase } from '../practice/progress';
import type { PracticeCase } from '../practice/types';

const CredentialStudy = lazy(() => import('../practice/credentials/Study'));
const Assessment = lazy(() => import('../practice/assessment/Assessment'));
const ConceptStudy = lazy(() => import('../practice/range/ConceptStudy'));
const MixedPractice = lazy(() => import('../practice/analytics/MixedPractice'));
const Applied = lazy(() => import('../practice/range/Applied'));
const PracticeMix = lazy(() => import('../practice/range/PracticeMix'));

type Write = (id: string, record: RecordOfCase) => void;
const pageLayout = 'mx-auto w-full px-4 pb-12 text-text-primary sm:px-6 lg:pt-8 [&_a:focus-visible]:outline [&_button:focus-visible]:outline [&_a:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-offset-4';
const page = pageLayout + ' practice-page max-w-5xl pt-4';
const smallLink = 'inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-jargon-hi';
const label = 'font-mono text-sm text-text-secondary';

export default function Practice() {
  const id = useUserStore(s => s.user?.id);
  return id ? <PracticeWorkspace user={id} key={id} /> : null;
}

export function PracticeWorkspace({ user, preview = false }: { user: string; preview?: boolean }) {
  const { caseId } = useParams();
  useEffect(() => { if (!preview) expireResponses(user); }, [user, preview, caseId]);
  const [params] = useSearchParams();
  const main = useRef<HTMLElement>(null);
  useEffect(() => { main.current?.scrollIntoView?.({ block: 'start' }); }, [caseId]);
  const [data, setData] = useState(() => readPractice(user, cases));
  const [failed, setFailed] = useState(false);
  const item = cases.find(c => c.id === caseId);
  const restore = (incoming: Progress) => {
    const next = mergePractice(mergePractice(data, readPractice(user, cases)), incoming);
    setData(next);
    setFailed(!savePractice(user, next));
  };
  const write: Write = (id, record) => {
    const next = mergePractice(data, readPractice(user, cases));
    next[id] = record;
    setData(next);
    setFailed(!savePractice(user, next));
  };
  const credentialExam = params.get('q')?.trim().toUpperCase() === 'AIGP' && ['check', 'diagnostic'].includes(params.get('set') ?? '');
  if (!preview && !caseId && (params.has('cert') || credentialExam)) {
    return <main className={pageLayout + ' max-w-7xl ' + (params.get('mode') === 'learn' ? 'pt-1' : 'pt-4')}><Suspense fallback={<p role="status">loading study paths…</p>}>
      <CredentialStudy user={user} />
    </Suspense></main>;
  }
  const testing = !preview && !caseId && params.get('challenge') === '1';
  return <main ref={main} className={page + " scroll-mt-[70px]"}>
    {failed && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent-vantage px-4 text-sm">
      progress is temporary. this browser couldn't save it.
      <button type="button" className={smallLink} onClick={() => {
        const latest = mergePractice(data, readPractice(user, cases));
        setData(latest);
        setFailed(!savePractice(user, latest));
      }}>try saving again</button>
    </div>}
    {caseId ? item
      ? <Run key={caseId + params.toString()} user={user} item={item} data={data} write={write} review={params.get('review') === '1'} preview={preview} />
      : <div><h1>that case is unavailable</h1><Link className={smallLink} to="/practice">all practice →</Link></div>
      : <><Catalog user={user} data={data} preview={preview} />{!testing && <PracticeBackup data={data} restore={restore} failed={failed} />}</>}
  </main>;
}

function inSearch(c: PracticeCase, query: string) {
  if (!query.trim() || routeForName(query)?.id === c.id) return true;
  const visual = exampleForCase(c.id);
  if (visual && (matchesExample(visual, query) || query.trim().toLowerCase() === 'cphq')) return true;
  const extra = isCareCase(c.id) ? 'managed care healthcare quality CPHQ'
    : c.id === 'exam-biostats' ? 'BCACP'
    : ['governance','improvement','stars','coverage'].includes(c.id) || c.id.startsWith('methods-') ? 'CPHQ' : '';
  return [c.title, c.topic, c.concept, c.example, c.takeaway, ...c.termIds, extra, JSON.stringify(c.evidence),
    ...(isCareCase(c.id) ? fieldTerms[c.id].flatMap(t => [t.term, t.meaning]) : []),
    ...c.challenges.flatMap(q => [q.prompt, JSON.stringify(q.evidence)])].join(' ').toLowerCase().includes(query.trim().toLowerCase());
}

const models = new Map([
  ['economics', ReturnModel], ['depth-screening', ScreenModel], ['methods-capability', CapabilityModel],
  ['variant-individuals', ChartModel], ['depth-risk', SafeguardModel], ['systems-delivery', ProjectModel],
  ['exam-health-it', OutageModel], ['mc-variation', ShiftModel],
  ['mc-measures', ReachModel], ['mc-access', AccessModel], ['mc-pdc', CoverageModel],
  ['mc-equity', EquityModel], ['mc-safety', SafetyModel], ['mc-value', ValueModel],
]);

function focusOf(params: URLSearchParams) {
  const focus = params.get('focus');
  return focus === 'model' || focus === 'brief' || focus === 'number' ? focus : '';
}

function hasFocus(c: PracticeCase, focus: ReturnType<typeof focusOf>, preview = false) {
  if (!focus) return true;
  return focus === 'model' ? !preview || models.has(c.id) : c.challenges.some(q => q.kind === focus);
}

function filters(params: URLSearchParams, review: boolean) {
  const result = new URLSearchParams();
  const program = guidedProgram(params.get('course'));
  const path = params.get('path');
  if (path === 'managed-care' || path === 'interview') result.set('path', path);
  if (program) result.set('course', program.id);
  const track = trackFor(params.get('track'));
  if (track && !program && !result.has('path')) result.set('track', track);
  if (focusOf(params)) result.set('focus', focusOf(params));
  if (review) result.set('review', '1');
  if (params.get('q')) result.set('q', params.get('q')!);
  return result.size ? '?' + result.toString() : '';
}

function Catalog({ user, data, preview }: { user: string; data: Progress; preview: boolean }) {
  const [params, setParams] = useSearchParams();
  const [concepts, setConcepts] = useState(params.get('concepts') === '1');
  const [vocabulary, setVocabulary] = useState<import('../lib/database.types').TermRow[]>();
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    if (!concepts || vocabulary || preview) return;
    let active = true;
    setUnavailable(false);
    import('../lib/data').then(api => api.fetchAllTerms())
      .then(rows => { if (active) setVocabulary(rows); })
      .catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, [concepts, vocabulary, preview]);
  const review = params.get('review') === '1';
  const program = guidedProgram(params.get('course'));
  const query = params.get('q') ?? '';
  const focus = focusOf(params);
  const care = params.get('path') === 'managed-care';
  const interview = params.get('path') === 'interview';
  const path = care ? carePath : interview ? interviewPath : '/practice';
  const track = !care && !interview && !program ? trackFor(params.get('track')) : undefined;
  const scope = care ? managedCareCases : interview ? interviewCases :
    track ? cases.filter(c => pathCases(track).includes(c.id)) : cases;
  const pool = scope.filter(c => matches(c, program?.id) && (!review || data[c.id]?.missed.length)
    && hasFocus(c, focus, preview) && inSearch(c, query));
  // A first-question draft has no durable cursor yet. Keep it discoverable
  // on return, including a redo or a review of an already finished case.
  const recent = !preview && !review && !query && !focus && !track && !program
    ? pool.flatMap(c => [false,true].map(retry => {
      const draft=caseDraft(user,c.id,retry,false).read(data[c.id]?.updated??0,c.challenges);
      return {c,retry,draft};
    })).filter(r=>r.draft).sort((a,b)=>(b.draft?.sequence??0)-(a.draft?.sequence??0))[0] : undefined;
  const next = recent?.c ?? preferred(pool, data);
  const elsewhere = !pool.length && !preview && !review && !interview && !focus && (care || program)
    ? exampleForTerm(query) : undefined;
  const missed = scope.reduce((n, c) => n + (data[c.id]?.missed.length ?? 0), 0);
  const mixed = !preview && !track && !care && !interview && !program && !focus && !review && query.trim().toLowerCase() === 'cphq';
  const aigp = !preview && !track && !care && !interview && !program && !focus && !review && query.trim().toLowerCase() === 'aigp';
  const mix = !preview && !mixed && !aigp && !review && params.get('mix') === '1' && !!pool.length;
  const filtered = !!program || !!track || review || !!query || !!focus;
  const suffix = filters(params, review);
  const showBookmarks = !preview && !mix && !filtered && !care && !interview;
  const leaveMix = () => setParams({}, { replace: true });
  const testing = new URLSearchParams(params);
  testing.set('challenge','1');
  if (!preview && params.get('challenge')==='1' && !aigp) {
    return <Suspense fallback={<p role="status">loading questions…</p>}>
      <Assessment user={user} ids={pool.map(c=>c.id)} qualityOnly={mixed} resume={params.get('resume')==='1'}
        leave={()=>{const prev=new URLSearchParams(params);prev.delete('challenge');prev.delete('resume');setParams(prev,{replace:true});}}/>
    </Suspense>;
  }
  if (!preview && params.get('mix') === 'resume') {
    return <>
      <Link className={smallLink} to="/practice">← all practice</Link>
      <h1 className="text-3xl font-semibold tracking-tight">mixed practice</h1>
      <Suspense fallback={<p role="status">loading practice…</p>}>
        <PracticeMix key="resume" user={user} leave={leaveMix} />
      </Suspense>
    </>;
  }
  const count = (care || interview ? scope : weeks).filter(c => data[c.id]?.done).length;
  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      {preview ? <span className={label}>jargon / practice</span> : <Link className={smallLink} to={program ? '/program/' + program.id : '/plan'}>← {program?.title ?? 'your plan'}</Link>}
      {filtered ? <Link className={smallLink} to={path}>{care ? 'all seven cases' : interview ? 'all interview cases' : 'all practice'}</Link> :
        missed > 0 && <Link to={path + (care || interview ? '&' : '?') + 'review=1'} className={smallLink}>review missed questions ({missed}) →</Link>}
    </div>
    <h1 className="text-3xl font-semibold tracking-tight">{review ? 'another try' : aigp ? 'AIGP practice' : mixed ? 'CPHQ practice' : care ? 'managed care & healthcare quality' : interview ? 'interview practice' : program ? program.title + ' practice' : track ? PATH_META[track].label + ' practice' : 'practice'}</h1>
    {showBookmarks && <Link to="/practice?cert=all" className={smallLink}>certification study · AIGP, CSPO, PMP + CPHQ →</Link>}
    {aigp && !params.has('set') && <nav aria-label="AIGP diagnostic" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
      <Link className={primary} to={learnPath('AIGP')}>AIGP lessons →</Link>
      <Link className={smallLink} to="/practice?q=AIGP&set=diagnostic">full diagnostic · 100 questions →</Link>
      <Link className={smallLink} to="/practice?q=AIGP&set=check">20-minute check →</Link>
      <Link className={smallLink} to="/practice?cert=AIGP">case + topic index →</Link>
    </nav>}
    {mixed && <Link className={smallLink + ' mr-4'} to={learnPath('CPHQ')}>CPHQ lessons →</Link>}
    {mixed && <Link className={smallLink + ' mr-4'} to="/practice?cert=CPHQ">CPHQ case + topic index →</Link>}
    {program?.id === 'pmp-exam' && <Link className={smallLink + ' mr-4'} to={learnPath('PMP')}>PMP lessons →</Link>}
    {program?.id === 'pmp-exam' && <Link className={smallLink} to="/practice?cert=PMP">PMP · try the rollout case →</Link>}
    {!preview && !program && !track && !care && !interview && !review && ['PMP','CSPO'].includes(query.trim().toUpperCase()) &&
      <>
        <Link className={smallLink + ' mr-4'} to={learnPath(query.trim().toUpperCase()==='PMP'?'PMP':'CSPO')}>{query.trim().toUpperCase()} lessons →</Link>
        <Link className={smallLink} to={'/practice?cert='+query.trim().toUpperCase()}>open the {query.trim().toUpperCase()} story →</Link>
      </>}
    {showBookmarks && <PracticeResume user={user} concepts={false} />}
    {mixed && <Link to={'/practice?'+testing.toString()} className={smallLink}>56-question diagnostic · feedback at the end →</Link>}
    {aigp ? <AigpStudy user={user} /> : mixed ? <div className="mt-4">
      <Suspense fallback={<p role="status">loading practice…</p>}><MixedPractice user={user} leave={leaveMix} /></Suspense>
      <details className="mt-4 rounded-xl border border-border-default bg-surface-card px-4">
        <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">identifier decoder</summary>
        <p className="pb-2 text-sm text-text-secondary">real naming conventions stay labeled real. catalog numbers with no natural decode are retrieved by contrast. artificial aids, if used, are labeled artificial.</p>
        {decodesForTrack('cphq').map(entry => <IdentifierDecode key={entry.id} entry={entry} />)}
      </details>
    </div> : (care || interview) && !review ? <div className="mt-2 space-y-1">
      <p className="text-body text-text-secondary">{care
        ? 'Seven five-minute cases for CPHQ practice. Try a worked example as you go. Finish a case for a bonus decision. Short reviews return here on this device.'
        : 'Open a case to rehearse right away or work through its questions first. Compare your answer with a fictional example. Progress saves on this device.'}</p>
      <div className="flex flex-wrap items-center gap-x-4">
        <span className={label}>{count} of {scope.length} finished</span>
        <Link className={smallLink} to="/practice">all practice →</Link>
      </div>
    </div> : <p className="mt-2 text-body text-text-secondary">Read the evidence, make a call and check your reasoning. Practice saves on this device.</p>}
    {!preview && !mixed && !aigp && !review && !!pool.length && <div className="flex flex-wrap gap-x-4">
      <Link to={'/practice' + suffix + (mix ? '' : (suffix ? '&' : '?') + 'mix=1')} className={smallLink}>
        {mix ? '← browse cases' : pool.length === 1 ? 'try eight variations →' : 'mix these cases →'}
      </Link>
      <Link to={'/practice?'+testing.toString()} className={smallLink}>test yourself · answers at the end →</Link>
      {!care && !interview && !filtered && !mix && <Link to="/practice?q=CPHQ" className={smallLink}>CPHQ · try a mixed question →</Link>}
      {!care && !interview && !filtered && !mix && <Link to="/practice?q=AIGP" className={smallLink}>AIGP · teach first →</Link>}
    </div>}
    {!mix && !care && !interview && !review && !track && !focus && !query && !preview &&
      <details className="my-3 rounded-xl border border-border-default bg-surface-card px-4"
        open={concepts} onToggle={e => setConcepts(e.currentTarget.open)}>
        <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">practice concepts in context{!concepts && readConceptResume(user,program?.id) ? ' · resume' : ''}</summary>
        {concepts && <Suspense fallback={<p role="status">loading practice…</p>}>
          {unavailable && <p role="status" className="text-sm">showing built-in exercises. reopen to retry the vocabulary list.</p>}
          {vocabulary || unavailable
            ? <ConceptStudy key={program?.id ?? 'all'} user={user} program={program?.id} vocabulary={vocabulary} />
            : <p role="status">loading vocabulary…</p>}
        </Suspense>}
      </details>}
    {mix && <Suspense fallback={<p role="status">loading practice…</p>}>
      <PracticeMix ids={pool.map(c => c.id)} user={user} leave={leaveMix} />
    </Suspense>}
    {care && !review && !preview && !filtered && !mix && <CphqOutline />}
    {care && !preview && !filtered && !mix && <RecallPractice user={user} data={data} key={user} />}
    {!mix && !filtered && next && <section className="mt-6 grid items-center gap-4 rounded-xl border border-accent-jargon/50 bg-accent-jargon/[0.08] p-4 sm:grid-cols-[1fr_auto] sm:p-6">
      <div>
        <p className={label}>{recent || data[next.id] ? 'pick up here' : 'up next'} · {next.week && !interview ? 'week ' + next.week : next.topic}</p>
        <h2 className="mt-2 text-xl font-semibold">{next.title}</h2>
        <p className="mt-2 text-sm text-text-secondary">{recent?.draft
          ? (recent.retry ? 'review' : 'case') + ' · question ' + (recent.draft.position+1) + ' of ' + recent.draft.queue.length
          : next.challenges.length + ' questions'}{interview ? ' · one interview follow-up' : ' · ' + next.topic}</p>
      </div>
      <Link to={'/practice/' + next.id + (recent?.retry ? filters(params,true) : suffix)} className={primary}>{recent ? 'resume '+(recent.retry?'review':'case') : data[next.id] ? 'continue' : 'try this case'} →</Link>
    </section>}
    {mixed && <details className="mb-3"><summary className={smallLink + ' cursor-pointer'}>official NAHQ questions ↗</summary><OfficialPractice /></details>}
    <div className="my-6 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
      <label className="block">
        <span className="mb-2 block text-sm font-medium">find an exercise</span>
        <input type="search" placeholder="PDC, Six Sigma, FHIR, ROI…" className="min-h-[48px] w-full rounded-lg border border-border-default bg-surface-card px-4 text-base focus:border-accent-jargon-hi"
          value={query} onChange={e => {
            const update = new URLSearchParams(params);
            update.delete('mix');
            if (e.target.value) update.set('q', e.target.value); else update.delete('q');
            setParams(update, { replace: true });
          }} />
      </label>
      {(!review || focus) && <label className="block">
        <span className="mb-2 block text-sm font-medium">show cases with</span>
        <select className="min-h-[48px] w-full rounded-lg border border-border-default bg-surface-card px-3 text-base text-text-primary"
          value={focus} onChange={e => {
            const update = new URLSearchParams(params);
            update.delete('mix');
            if (e.target.value) update.set('focus', e.target.value); else update.delete('focus');
            setParams(update, { replace: true });
          }}>
          <option value="">any activity</option>
          <option value="number">calculations</option>
          <option value="brief">written decisions</option>
          <option value="model">interactive models</option>
        </select>
      </label>}
    </div>
    {!mixed && !review && !interview && !preview && query.trim().toLowerCase() === 'cphq' && <OfficialPractice />}
    {focus && !!pool.length && <p role="status" className="mb-3 text-sm text-text-secondary">
      {pool.length} {pool.length === 1 ? 'case' : 'cases'}{focus === 'model' ? ' · try an interactive example as you go. some models unlock after the case.' : ' · each case keeps its full set of questions.'}
    </p>}
    {elsewhere && <Link className={smallLink} to={exampleUrl(elsewhere)}>in all practice · {elsewhere.title} →</Link>}
    {!aigp && !pool.length && !elsewhere && <p role="status">{review && !missed ? 'nothing left to revisit.' : 'no cases match this search.'} <Link className={smallLink} to={path}>show all</Link></p>}
    {!care && !interview && !program && !filtered && <Link className={smallLink + ' mb-3'} to={interviewPath}>practice for an interview →</Link>}
    {(aigp ? [] : interview ? interviewGroups : groups).map(group => {
      const items = group.items.filter(c => pool.includes(c));
      if (!items.length) return null;
      const isWeeks = group.id === 'weeks';
      const managed = group.id === 'managed-care';
      const finished = items.filter(item => data[item.id]?.done).length;
      return <details key={group.id + String(filtered) + String(mix)} open={!mix && (isWeeks || care || filtered)} className="mb-3 rounded-xl border border-border-default bg-surface-card px-4 sm:px-6">
        <summary className="min-h-[52px] cursor-pointer py-4 font-semibold">{managed && care ? 'weekly cases' : group.title}
          <span className="ml-2 inline-block text-sm font-normal text-text-secondary">{(interview || isWeeks) && !filtered ? finished + ' of ' + items.length + ' finished' : items.length + (items.length === 1 ? ' case' : ' cases')}</span>
        </summary>
        {managed && !care && !filtered && <Link to={carePath} className={smallLink}>open the seven-week path →</Link>}
        <ul className="practice-case-list">{items.map(c => {
          const state = data[c.id];
          const inProgress = caseDraft(user,c.id,review,preview).read(state?.updated??fresh().updated,c.challenges);
          return <li className="border-t border-border-default" key={c.id}>
            <Link to={'/practice/' + c.id + suffix} className="flex min-h-[64px] items-center justify-between gap-3 py-3 hover:text-accent-jargon-hi">
              <span>
                <span className="block text-sm text-text-secondary">{c.week && !interview && 'week ' + c.week + ' · '}{c.topic}</span>
                <span className="mt-1 block font-semibold">{c.title}</span>
                {(query || focus === 'model') && exampleForCase(c.id) && !review && !preview && <span className="mt-1 block text-sm text-text-secondary">
                  try it · {exampleForCase(c.id)?.title}
                </span>}
                {!!state?.missed.length && <span className="block text-sm text-accent-vantage">{state.missed.length} to revisit</span>}
              </span>
              <span className="shrink-0 text-sm text-accent-jargon-hi">{inProgress ? 'resume' : review ? 'review' : state?.cursor ? 'resume' : state?.done ? '✓ redo' : state ? 'resume' : 'start'} →</span>
            </Link>
          </li>;
        })}</ul>
      </details>;
    })}
    {(care || interview) && !preview && <AscentPractice key={path} data={data} interview={interview} />}
    <p className="mt-6 text-sm text-text-secondary">Fictional cases for practice. Exercise rules and examples can differ from current policies and exam specifications.</p>
  </>;
}

function Run({ user, item, data, write, review, preview }: {
  user: string; item: PracticeCase; data: Progress; write: Write; review: boolean; preview: boolean;
}) {
  const [params] = useSearchParams();
  const managed = isCareCase(item.id);
  const care = managed && params.get('path') === 'managed-care';
  const interview = isInterviewCase(item.id) && params.get('path') === 'interview';
  const interviewId = isCareCase(item.id) || isInterviewCase(item.id) ? item.id : undefined;
  const suffix = filters(params, review);
  const program = guidedProgram(params.get('course'));
  const track = trackFor(new URLSearchParams(suffix).get('track'));
  const r = data[item.id] ?? fresh();
  const [draft] = useState(() => caseDraft(user, item.id, review, preview));
  const [saved] = useState(() => draft.read(r.updated, item.challenges));
  const [queue] = useState(() => saved?.queue ?? (review ? r.missed : item.challenges.map((_, i) => i)));
  const [position, setPosition] = useState(saved?.position ?? (review ? 0 : r.cursor));
  const [started, setStarted] = useState(!!saved || review || r.cursor > 0 || (!!data[item.id] && !r.done));
  const [paused, setPaused] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'saved' | 'failed' | 'delete-failed'>();
  const [conflict, setConflict] = useState(false);
  const reloadButton = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (conflict) reloadButton.current?.focus(); }, [conflict]);
  function currentCopy() {
    const latest = readPractice(user, [item])[item.id];
    if ((latest && latest.updated > r.updated) || draft.changedElsewhere()) {
      setConflict(true);
      return false;
    }
    return true;
  }
  const wasPaused = useRef(false);
  const pauseButton = useRef<HTMLButtonElement>(null);
  const resumeButton = useRef<HTMLButtonElement>(null);
  const back = managed && !suffix ? carePath : '/practice' + suffix;
  const backLabel = review ? 'missed questions' : suffix ? 'back to cases' : managed ? 'managed care' : 'all practice';
  useEffect(() => {
    if (paused) resumeButton.current?.focus();
    else if (wasPaused.current) pauseButton.current?.focus();
    wasPaused.current = paused;
  }, [paused]);
  const core = exampleForCase(item.id);
  const visual = preview ? undefined : core ?? {
    title: item.topic, action: 'test a different scenario',
    bridge: item.example,
  };
  const requested = !!visual && !review && (params.get('example') === '1' || (params.get('focus') === 'model' && !(r.done && models.has(item.id))) ||
    (!!core && exampleForTerm(params.get('q') ?? '') === core));
  const [example, setExample] = useState(requested);
  const [explore, setExplore] = useState(requested);
  const visualRegion = useRef<HTMLElement>(null);
  useEffect(() => {
    if (explore) visualRegion.current?.scrollIntoView?.({ block: 'nearest' });
  }, [explore]);
  const done = position >= queue.length;
  const step = queue[position] ?? 0;
  const current = item.challenges[step]!;
  const sameGroup = groups.find(g => g.items.includes(item))!;
  const focus = focusOf(params);
  const Model = models.get(item.id);
  const extension = cases.find(c => (!track || pathCases(track).includes(c.id)) && c.id === extensions[item.id] && matches(c, program?.id)
    && hasFocus(c, focus, preview) && !data[c.id]?.done);
  const cmsPage = ['depth-d08', 'variant-stars-classes'].includes(item.id) ? 110 : item.id === 'depth-supd' ? 118 : undefined;
  const source = isCareCase(item.id) ? <CareSources id={item.id} /> : cmsPage && <a className={smallLink} target="_blank" rel="noopener noreferrer"
    href={'https://www.cms.gov/files/document/2027-star-ratings-technical-notes.pdf#page=' + cmsPage}>
    CMS · 2027 Star Ratings technical notes (PDF) ↗
  </a>;
  const sourceItems = track ? cases.filter(c => pathCases(track).includes(c.id)) : interview ? interviewCases : focus && !care ? cases : sameGroup.items;
  const after = sourceItems.indexOf(item) + 1;
  const ordered = (interview || managed) && !focus ? [...sourceItems.slice(after), ...sourceItems.slice(0, after)] : sourceItems;
  const next = preferred(ordered.filter(c => c !== item && hasFocus(c, focus, preview) && !data[c.id]?.done && matches(c, program?.id)
    && inSearch(c, params.get('q') ?? '')), data);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (done) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: 'start' });
    }
  }, [done]);
  const restart = () => {
    if (!currentCopy()) return;
    draft.clear();
    setExplore(false);
    setExample(false);
    setStarted(true);
    setPosition(0);
    write(item.id, { ...r, cursor: 0, updated: Date.now() });
  };
  const toggle = visual && <button type="button" className={smallLink + ' text-left'} aria-expanded={explore}
    onClick={() => setExplore(!explore)}>
    {explore ? '← back to the example' : 'try it · ' + visual.action}
  </button>;
  const chart = explore && visual && <section aria-label={visual.title} ref={visualRegion}
    className="min-w-0 scroll-mt-[96px] rounded-xl border border-border-default bg-surface-card p-3 sm:p-4">
    <h2 className="text-lg font-semibold">{visual.title}</h2>
    <Suspense fallback={<p role="status">loading example…</p>}>
      <Applied id={item.id} user={user} />
    </Suspense>
  </section>;
  return <>
    {conflict && <div role="alert" className="mb-4 space-y-2 rounded-xl border border-border-default p-4">
      <p>this case changed in another tab. copy any unsaved text before reloading.</p>
      <button ref={reloadButton} type="button" className={quiet} onClick={() => window.location.reload()}>reload saved case</button>
    </div>}
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3">
      <Link className={smallLink} to={back}>← {backLabel}</Link>
      <span className={label}>{item.week && !interview && 'week ' + item.week + ' · '}{item.topic}</span>
    </div>
    <h1 tabIndex={-1} ref={heading} className="mb-4 scroll-mt-[96px] focus:outline-none text-2xl font-semibold tracking-tight sm:text-3xl">{item.title}</h1>
    {!preview && !started && !done && !review && !(explore && visual) && <ExplainCase item={item} user={user} />}
    {managed && !preview && !started && !review && !done && <RecallPractice compact user={user} data={data} key={user} />}
    {paused && <section aria-label="case paused" className="max-w-xl space-y-3 rounded-xl border border-border-default bg-surface-card p-4 sm:p-6">
      <h2 className="text-xl font-semibold">paused · question {position + 1} of {queue.length}</h2>
      <div role="progressbar" aria-valuenow={position} aria-valuemax={queue.length} aria-label="questions finished"
        className="h-2 overflow-hidden rounded-full bg-accent-jargon/[0.14]">
        <div className="h-full rounded-full bg-accent-jargon-hi" style={{width: 100 * position / queue.length + '%'}} />
      </div>
      <p className="text-sm text-text-secondary">{draft.hasCopy()
        ? 'save again to keep later edits. moving on clears the copy.'
        : 'you can switch cases in this tab. unsaved text clears on reload or close.'}</p>
      {!preview && current.kind !== 'choice' && <div className="space-y-1">
        <button type="button" className={quiet} onClick={() => {
          if (currentCopy()) setCopyStatus(draft.save() ? 'saved' : 'failed');
        }}>
          {draft.hasCopy() ? 'update saved draft' : 'save draft on this device'}
        </button>
        {copyStatus === 'saved' && <p role="status" className="text-sm">draft saved in this browser</p>}
        <p className="text-sm text-text-secondary">private devices only. reopen for 24 hours. after that, your next practice visit removes the text.</p>
        {copyStatus === 'failed' && <p role="alert">couldn’t save. check that you entered an answer and keep this tab open.</p>}
        {copyStatus === 'delete-failed' && <p role="alert">couldn’t remove the saved draft. check browser storage and try again.</p>}
      </div>}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={primary} ref={resumeButton} onClick={() => setPaused(false)}>resume {review ? 'review' : 'case'}</button>
        <Link className={quiet} to={back}>browse {review ? 'review' : 'cases'}</Link>
      </div>
      <Link className={smallLink} to={back} onClick={event => {
        if (!draft.clear()) { event.preventDefault(); setCopyStatus('delete-failed'); }
      }}>discard this answer and leave</Link>
    </section>}
    <div hidden={paused}>
    {!done && !preview && interviewId && <QuickRehearsal id={interviewId} key={started ? 'active' : 'intro'}>
      {r.done && !started ? <AscentPractice data={data} id={interviewId} /> : null}
    </QuickRehearsal>}
    {done ? <section className="max-w-2xl space-y-4 rounded-xl border border-border-default bg-surface-card p-3 sm:p-6">
      <h2 className="text-xl font-semibold">{review ? 'review complete' : 'case complete'}</h2>
      <p className="leading-relaxed">{item.takeaway}</p>
      {!preview && !(explore && visual) && <ExplainCase item={item} user={user} />}
      {r.done && managed && !preview && <p className="text-sm text-text-secondary">
        Come back on {dayLabel(dueDay(firstRecall(r)))} for a short review in{' '}
        <Link to={carePath} className="font-semibold text-accent-jargon-hi underline underline-offset-4">managed care</Link>.
      </p>}
      {isCareCase(item.id) && <FieldLanguage id={item.id} />}
      {!review && toggle}
      {!review && chart}
      {r.done && Model && <Model />}
      {r.done && !preview && isCareCase(item.id) && <FieldDecision id={item.id} />}
      {r.done && !preview && interviewId && <AscentPractice data={data} id={interviewId} />}
      {!!r.missed.length && <p>{r.missed.length} {r.missed.length === 1 ? 'question is' : 'questions are'} ready to revisit.</p>}
      <div className="flex flex-wrap gap-3">
        {review ? <Link to={'/practice' + suffix} className={primary}>back to review</Link> :
          next && <Link to={'/practice/' + next.id + suffix} className={primary}>next · {next.title} →</Link>}
        {!review && !!r.missed.length && <Link className={quiet} to={'/practice/' + item.id + filters(params, true)}>retry missed questions</Link>}
        {interview && <Link className={quiet} to={interviewPath}>interview topics</Link>}
        {managed && <Link className={quiet} to={carePath}>managed care path</Link>}
        <Link className={quiet} to="/practice">all cases</Link>
      </div>
      {!review && extension && next !== extension && !params.get('q') &&
        <Link className={smallLink} to={'/practice/' + extension.id + (care || interview ? '' : suffix)}>go deeper · {extension.title} →</Link>}
      {source}
      {!preview && item.programIds.map(id => <Link className={smallLink + ' mr-4'} key={id} to={'/program/' + id}>{guidedProgram(id)?.title} →</Link>)}
    </section> : !started ? <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
      <div className="space-y-4">
        <p className="leading-relaxed">{item.concept}</p>
        {isCareCase(item.id) && <FieldLanguage id={item.id} />}
        <div className="border-l-2 border-accent-jargon-hi pl-4">
          <h2 className="mb-1 text-sm font-semibold text-accent-jargon-hi">{explore && core ? 'what changes?' : 'worked example'}</h2>
          <p className="text-body">{explore && visual ? visual.bridge : item.example}</p>
          {toggle}
        </div>
        {source}
      </div>
      {chart || <Exhibit data={item.evidence} />}
      {r.done && !!r.missed.length && <Link className={quiet} to={'/practice/' + item.id + filters(params, true)}>retry missed questions</Link>}
      {r.done && Model && <details className="max-w-2xl lg:col-span-2">
        <summary className="min-h-[48px] cursor-pointer py-3 font-semibold text-accent-jargon-hi">explore the model again</summary>
        <Model />
      </details>}
      {r.done && !preview && !explore && isCareCase(item.id) && <FieldDecision id={item.id} />}
      <button type="button" onClick={restart} className={primary + ' lg:justify-self-start'}>{r.done ? 'try again' : 'your turn'} · {queue.length} questions →</button>
    </div> : <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className={label}>question {position + 1} of {queue.length}</p>
        <button type="button" ref={pauseButton} className={quiet} onClick={() => { setCopyStatus(undefined); setPaused(true); }}>pause {review ? 'review' : 'case'}</button>
        <button type="button" className={smallLink} aria-expanded={example} onClick={() => { setExample(!example); setExplore(false); }}>{example ? 'hide example' : 'see worked example'}</button>
      </div>
      {example && <section className="mb-6 space-y-3 border-l-2 border-accent-jargon-hi pl-4 text-body">
        <p>{item.concept}</p><p>{explore && visual ? visual.bridge : item.example}</p>
        {toggle}
        {chart}
        {isCareCase(item.id) && <FieldLanguage id={item.id} />}
        {source}
      </section>}
      <div hidden={example && explore}>
        <Question key={step} q={current} evidence={item.evidence} last={position === queue.length - 1}
          initial={saved?.position === position ? saved.answer : undefined}
          onDraft={answer => draft.keep({ answer, question: current, position, queue, updated: r.updated })}
          onExplore={visual ? () => { setExample(true); setExplore(true); } : undefined}
          onMiss={() => {
            if (!currentCopy()) return;
            const next = markMiss(r, step);
            draft.markMiss(next.updated);
            write(item.id, next);
          }}
          onNext={miss => {
            if (!currentCopy()) return;
            if (!draft.clear()) { setCopyStatus('delete-failed'); setPaused(true); return; }
            write(item.id, advance(r, step, item.challenges.length, review, miss));
            setExample(false);
            setExplore(false);
            setPosition(position + 1);
          }} />
      </div>
      {example && explore && <button type="button" className={quiet}
        onClick={() => { setExample(false); setExplore(false); }}>return to question {position + 1}</button>}
    </>}
    </div>
  </>;
}
