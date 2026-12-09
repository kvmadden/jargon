import { describe, expect, it } from 'vitest';
import { GUIDED_PROGRAMS } from './guided-programs';
import { programTermIds, type PlanGoal } from './plan';
import { LESSON_SIZE } from './lesson-engine';
import { buildStudyPicture, continueDetail, continueHeadline, planLine } from './study-picture';

const NOW = new Date(2026, 11, 8, 9, 0, 0);
const term = (id: string, path: string, difficulty = 1) => ({ id, term: id, path, difficulty }) as any;
const row = (termId: string, over: Record<string, unknown> = {}) =>
  ({ term_id: termId, correct_count: 0, mastery_score: 0, next_review_at: null, created_at: '2026-11-01T12:00:00Z', ...over }) as any;
const mastered = (termId: string, due: boolean) =>
  row(termId, { correct_count: 4, mastery_score: 0.9, next_review_at: new Date(NOW.getTime() + (due ? -7 : 12) * 86400000).toISOString() });

const pbi = programTermIds('pl300-power-bi');
const pbiPath = GUIDED_PROGRAMS['pl300-power-bi'].pathId;
const TERMS = [term('git-a', 'git-cli'), term('git-b', 'git-cli'), term('git-c', 'git-cli'), ...pbi.map((id) => term(id, pbiPath))];
const goal = (over: Partial<PlanGoal> = {}): PlanGoal => ({ id: 'g', programId: 'pl300-power-bi', name: null, targetDate: '2026-12-17', startedOn: '2026-12-08', startMastered: 0, startStarted: 0, source: 'you', ...over });
const coding = { active_domain: 'coding', guided_program_id: null } as any;

describe('buildStudyPicture', () => {
  it('with no goal, takes new terms from the path in progress and names it', () => {
    const p = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [], now: NOW });
    expect(p.topGoal).toBeNull();
    expect(p.newFrom).toBe('git + cli');
    expect(p.session).toMatchObject({ reviews: 0, newTerms: 3, due: 3, first: 'new' });
    expect(p.next.kind).toBe('lesson');
    expect(continueHeadline(p.session)).toBe('3 due, about 3 min');
    expect(continueDetail(p.session, p.newFrom)).toBe('3 new from git + cli');
  });

  it('puts due reviews first, then the goal pace', () => {
    const progress = { 'git-a': mastered('git-a', true), 'git-b': mastered('git-b', true) };
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    const perDay = Math.ceil(pbi.length / 10);
    expect(p.topGoal?.perDay).toBe(perDay);
    expect(p.session).toMatchObject({ reviews: 2, newTerms: perDay, first: 'review' });
    expect(p.next.kind).toBe('review');
    expect(continueDetail(p.session, p.newFrom)).toBe(`2 reviews, then ${perDay} new from PL-300 Power BI`);
  });

  it('counts reviews for a goal whose course is outside the world on screen', () => {
    const progress = { [pbi[0]!]: mastered(pbi[0]!, true) };
    expect(buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [], now: NOW }).reviewDue).toBe(0);
    expect(buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW }).reviewDue).toBe(1);
  });

  it('starts the goal lesson from its first module with open terms', () => {
    const p = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [goal()], now: NOW });
    expect(p.next.kind).toBe('lesson');
    if (p.next.kind !== 'lesson') return;
    expect(p.next.pathId).toBe(pbiPath);
    const firstModule = new Set(GUIDED_PROGRAMS['pl300-power-bi'].modules[0]!.termIds);
    expect(p.next.terms.every((t) => firstModule.has(t.id))).toBe(true);
  });

  it('is done for today once the day\'s new terms are met, and still offers one more', () => {
    const perDay = Math.ceil(pbi.length / 10);
    const progress = Object.fromEntries(pbi.slice(0, perDay).map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: NOW.toISOString() })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.session.due).toBe(0);
    expect(p.next.kind).toBe('none');
    expect(p.more.kind).toBe('lesson');
    expect(continueHeadline(p.session)).toBe('done for today');
  });

  it('counts terms met on an earlier day and studied again today toward the day', () => {
    const lastWeek = new Date(NOW.getTime() - 7 * 86400000).toISOString();
    const later = new Date(NOW.getTime() + 5 * 86400000).toISOString();
    // Every term of the course was first seen last week, so nothing is left to
    // start and the day asks for one lesson of practice. It was done today.
    const progress = Object.fromEntries(pbi.map((id, i) => [id, row(id, {
      correct_count: 1, mastery_score: 0.3, created_at: lastWeek, next_review_at: later,
      updated_at: i < LESSON_SIZE ? NOW.toISOString() : lastWeek,
    })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.topGoal?.perDay).toBe(0);
    expect(continueHeadline(p.session)).toBe('done for today');
    // Control: with nothing touched today the day is still open.
    const idle = Object.fromEntries(pbi.map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: lastWeek, updated_at: lastWeek, next_review_at: later })]));
    expect(buildStudyPicture({ terms: TERMS, progress: idle, profile: coding, goals: [goal()], now: NOW }).session.due).toBe(LESSON_SIZE);
  });

  it('opens a course lesson on terms not met yet, across modules, and keeps two places for started ones', () => {
    const modules = GUIDED_PROGRAMS['pl300-power-bi'].modules;
    const firstModule = [...modules[0]!.termIds];
    // The whole first module is started and none of it is mastered.
    const progress = Object.fromEntries(firstModule.map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3 })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.more.kind).toBe('lesson');
    if (p.more.kind !== 'lesson') return;
    const started = new Set(firstModule);
    expect(p.more.terms).toHaveLength(LESSON_SIZE);
    // Control for the old rule: the lesson is no longer stuck in module one.
    expect(p.more.terms.filter((t) => !started.has(t.id))).toHaveLength(LESSON_SIZE - 2);
    expect(p.more.terms.filter((t) => started.has(t.id))).toHaveLength(2);
    // With one term left to start, the rest of the lesson is practice.
    const allButOne = Object.fromEntries(pbi.slice(0, -1).map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3 })]));
    const last = buildStudyPicture({ terms: TERMS, progress: allButOne, profile: coding, goals: [goal()], now: NOW });
    expect(last.more.kind === 'lesson' && last.more.terms[0]!.id).toBe(pbi[pbi.length - 1]);
    expect(last.more.kind === 'lesson' && last.more.terms.length).toBe(LESSON_SIZE);
  });

  it('says how today moved the goal in one line', () => {
    const perDay = Math.ceil(pbi.length / 10);
    const none = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [goal()], now: NOW });
    expect(none.share).toEqual({ done: 0, target: perDay });
    expect(planLine(none)).toBe(`PL-300 Power BI: on pace, 0 of ${perDay} today`);

    const one = { [pbi[0]!]: row(pbi[0]!, { correct_count: 1, mastery_score: 0.3, created_at: NOW.toISOString() }) };
    const part = buildStudyPicture({ terms: TERMS, progress: one, profile: coding, goals: [goal({ name: 'interview prep' })], now: NOW });
    expect(planLine(part)).toBe(`interview prep: on pace, 1 of ${part.share.target} today`);
    expect(part.share.target).toBe(1 + part.session.newTerms);

    // Past the day's count the ask stays put and the line says it is done.
    const five = Object.fromEntries(pbi.slice(0, 5).map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: NOW.toISOString() })]));
    const over = buildStudyPicture({ terms: TERMS, progress: five, profile: coding, goals: [goal()], now: NOW });
    expect(over.share.done).toBe(5);
    expect(over.session.newTerms).toBe(0);
    expect(over.share.target).toBe(perDay);
    expect(planLine(over)).toBe(`PL-300 Power BI: on pace, today's ${perDay} done`);

    // No goal: the path stands in, with no pace word to claim.
    const path = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [], now: NOW });
    expect(planLine(path)).toBe('git + cli: 0 of 3 today');
    // Nothing to study: no line at all.
    expect(planLine(buildStudyPicture({ terms: [], progress: {}, profile: coding, goals: [], now: NOW }))).toBeNull();
    // An undated goal has no pace to report.
    const undated = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [goal({ targetDate: null })], now: NOW });
    expect(planLine(undated)).toBe('PL-300 Power BI: 0 of 5 today');
  });

  it('offers an early review when everything is mastered, and says when the next one is', () => {
    const only = [term('git-a', 'git-cli')];
    const p = buildStudyPicture({ terms: only, progress: { 'git-a': mastered('git-a', false) }, profile: coding, goals: [], now: NOW });
    expect(p.next.kind).toBe('none');
    expect(p.more.kind).toBe('review');
    expect(p.nextReviewText).toBe('next review in about 12 days');
  });

  it('has nothing to start when there are no terms at all', () => {
    const p = buildStudyPicture({ terms: [], progress: {}, profile: coding, goals: [], now: NOW });
    expect(p.next.kind).toBe('none');
    expect(p.more.kind).toBe('none');
    expect(p.session.due).toBe(0);
  });

  // Found in review, 2026-12-08. Each one failed before the fix.
  it('does not call the day done when only reviews were done', () => {
    const lastWeek = new Date(NOW.getTime() - 7 * 86400000).toISOString();
    // Six course terms met last week and practised again today. None is new.
    const progress = Object.fromEntries(pbi.slice(0, 6).map((id) => [id, row(id, { correct_count: 2, mastery_score: 0.5, created_at: lastWeek, updated_at: NOW.toISOString() })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.topGoal!.perDay).toBeGreaterThan(0);
    expect(p.session.newTerms).toBe(p.topGoal!.perDay);
    expect(p.share).toEqual({ done: 0, target: p.topGoal!.perDay });
  });

  it('keeps the day\'s ask steady while terms get started', () => {
    const soon = goal({ targetDate: '2026-12-09' });
    const before = buildStudyPicture({ terms: TERMS, progress: {}, profile: coding, goals: [soon], now: NOW });
    const ask = before.topGoal!.perDay!;
    expect(ask).toBe(Math.ceil(pbi.length / 2));
    const three = Object.fromEntries(pbi.slice(0, 3).map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: NOW.toISOString() })]));
    const after = buildStudyPicture({ terms: TERMS, progress: three, profile: coding, goals: [soon], now: NOW });
    expect(after.topGoal!.perDay).toBe(ask);
    expect(after.share).toEqual({ done: 3, target: ask });
    expect(after.session.newTerms).toBe(ask - 3);
  });

  it('calls it practice, not new, once every term is started', () => {
    const lastWeek = new Date(NOW.getTime() - 7 * 86400000).toISOString();
    const later = new Date(NOW.getTime() + 5 * 86400000).toISOString();
    const progress = Object.fromEntries(pbi.map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: lastWeek, updated_at: lastWeek, next_review_at: later })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.practice).toBe(true);
    expect(continueDetail(p.session, p.newFrom, p.practice)).toBe(`${LESSON_SIZE} to practise from PL-300 Power BI`);
    expect(planLine(p)).toMatch(/: on pace, 0 of 5 practised today$|: behind, 0 of 5 practised today$/);
  });

  it('brings started terms back while new ones are still left', () => {
    const lastWeek = new Date(NOW.getTime() - 7 * 86400000).toISOString();
    const progress = Object.fromEntries(pbi.slice(0, 4).map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: lastWeek, updated_at: lastWeek })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(p.more.kind).toBe('lesson');
    const ids = p.more.kind === 'lesson' ? p.more.terms.map((t) => t.id) : [];
    expect(ids).toHaveLength(LESSON_SIZE);
    const practised = ids.filter((id) => progress[id]);
    expect(practised).toHaveLength(2);
    expect(ids.filter((id) => !progress[id])).toHaveLength(LESSON_SIZE - 2);
  });
});
