import { describe, expect, it } from 'vitest';
import { GUIDED_PROGRAMS } from './guided-programs';
import { programTermIds, type PlanGoal } from './plan';
import { buildStudyPicture, continueDetail, continueHeadline } from './study-picture';

const NOW = new Date(2026, 11, 8, 9, 0, 0);
const term = (id: string, path: string, difficulty = 1) => ({ id, term: id, path, difficulty }) as any;
const row = (termId: string, over: Record<string, unknown> = {}) =>
  ({ term_id: termId, correct_count: 0, mastery_score: 0, next_review_at: null, created_at: '2026-11-01T12:00:00Z', ...over }) as any;
const mastered = (termId: string, due: boolean) =>
  row(termId, { correct_count: 4, mastery_score: 0.9, next_review_at: new Date(NOW.getTime() + (due ? -7 : 12) * 86400000).toISOString() });

const pbi = programTermIds('pl300-power-bi');
const pbiPath = GUIDED_PROGRAMS['pl300-power-bi'].pathId;
const TERMS = [term('git-a', 'git-cli'), term('git-b', 'git-cli'), term('git-c', 'git-cli'), ...pbi.map((id) => term(id, pbiPath))];
const goal = (over: Partial<PlanGoal> = {}): PlanGoal => ({ id: 'g', programId: 'pl300-power-bi', name: null, targetDate: '2026-12-17', startedOn: '2026-12-08', startMastered: 0, source: 'you', ...over });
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
    const perDay = Math.ceil(pbi.length / 10);
    const lastWeek = new Date(NOW.getTime() - 7 * 86400000).toISOString();
    const later = new Date(NOW.getTime() + 5 * 86400000).toISOString();
    // Every term of the course was first seen last week. Today's share was studied again today.
    const progress = Object.fromEntries(pbi.map((id, i) => [id, row(id, {
      correct_count: 1, mastery_score: 0.3, created_at: lastWeek, next_review_at: later,
      updated_at: i < perDay ? NOW.toISOString() : lastWeek,
    })]));
    const p = buildStudyPicture({ terms: TERMS, progress, profile: coding, goals: [goal()], now: NOW });
    expect(continueHeadline(p.session)).toBe('done for today');
    // Control: with nothing touched today the day is still open.
    const idle = Object.fromEntries(pbi.map((id) => [id, row(id, { correct_count: 1, mastery_score: 0.3, created_at: lastWeek, updated_at: lastWeek, next_review_at: later })]));
    expect(buildStudyPicture({ terms: TERMS, progress: idle, profile: coding, goals: [goal()], now: NOW }).session.due).toBe(perDay);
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
});
