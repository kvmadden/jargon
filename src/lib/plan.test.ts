import { describe, expect, it } from 'vitest';
import {
  daysBetween, daysLeftLabel, goalStatus, isDateKey, makeGoal, parseGoals,
  programTermIds, rankGoals, shortDate, todaySession, type PlanGoal,
} from './plan';
import { readAscentPlan, ascentReadMessage } from './ascent-plan';

const ids = programTermIds('pl300-power-bi');
function goal(over: Partial<PlanGoal> = {}): PlanGoal {
  return { id: 'g1', programId: 'pl300-power-bi', name: null, targetDate: '2026-12-20', startedOn: '2026-12-01', startMastered: 0, startStarted: 0, source: 'you', ...over };
}

describe('plan dates', () => {
  it('accepts real days and rejects impossible ones', () => {
    expect(isDateKey('2026-12-08')).toBe(true);
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('12/08/2026')).toBe(false);
    expect(isDateKey(null)).toBe(false);
  });
  it('counts whole days across a month and a clock change', () => {
    expect(daysBetween('2026-12-08', '2027-01-15')).toBe(38);
    expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
    expect(daysBetween('2026-12-08', '2026-12-07')).toBe(-1);
  });
  it('labels days left in plain words', () => {
    expect(daysLeftLabel(null)).toBe('no date yet');
    expect(daysLeftLabel(0)).toBe('today');
    expect(daysLeftLabel(1)).toBe('1 day left');
    expect(daysLeftLabel(-3)).toBe('3 days past');
    expect(shortDate('2027-01-15')).toBe('jan 15');
  });
});

describe('goalStatus', () => {
  it('works out the daily pace from what is left and the days to the date', () => {
    const mastered = new Set(ids.slice(0, 4));
    const s = goalStatus(goal({ targetDate: '2026-12-17' }), mastered, '2026-12-08');
    expect(s.total).toBe(ids.length);
    expect(s.remaining).toBe(ids.length - 4);
    expect(s.daysLeft).toBe(9);
    expect(s.perDay).toBe(Math.ceil((ids.length - 4) / 10));
  });
  it('is behind when the terms started trail the straight line by more than one lesson', () => {
    const s = goalStatus(goal({ startedOn: '2026-11-01', targetDate: '2026-12-10' }), new Set(), '2026-12-08');
    expect(s.state).toBe('behind');
  });
  it('is on pace on the day a goal is added', () => {
    expect(goalStatus(goal({ startedOn: '2026-12-08' }), new Set(), '2026-12-08').state).toBe('on-pace');
  });
  it('is done when every term is mastered, dated or not', () => {
    expect(goalStatus(goal({ targetDate: null }), new Set(ids), '2026-12-08').state).toBe('done');
    expect(goalStatus(goal({ targetDate: '2026-12-01' }), new Set(ids), '2026-12-08').state).toBe('done');
  });
  it('says no date and overdue honestly', () => {
    expect(goalStatus(goal({ targetDate: null }), new Set(), '2026-12-08').state).toBe('no-date');
    const late = goalStatus(goal({ targetDate: '2026-12-05' }), new Set(), '2026-12-08');
    expect(late.state).toBe('overdue');
    expect(late.daysLeft).toBe(-3);
  });
  it('uses the learner name for the goal when there is one', () => {
    expect(goalStatus(goal({ name: 'the next round' }), new Set(), '2026-12-08').title).toBe('the next round');
    expect(goalStatus(goal(), new Set(), '2026-12-08').title).toBe('PL-300 Power BI');
  });
});

describe('rankGoals', () => {
  it('puts overdue first, then behind, then the nearest date, undated and done last', () => {
    const today = '2026-12-08';
    const statuses = [
      goalStatus(goal({ id: 'done', targetDate: '2026-12-09' }), new Set(ids), today),
      goalStatus(goal({ id: 'nodate', targetDate: null }), new Set(), today),
      goalStatus(goal({ id: 'far', startedOn: today, targetDate: '2027-03-01' }), new Set(), today),
      goalStatus(goal({ id: 'near', startedOn: today, targetDate: '2026-12-20' }), new Set(), today),
      goalStatus(goal({ id: 'behind', startedOn: '2026-10-01', targetDate: '2026-12-30' }), new Set(), today),
      goalStatus(goal({ id: 'late', targetDate: '2026-12-01' }), new Set(), today),
    ];
    expect(rankGoals(statuses).map((s) => s.goal.id)).toEqual(['late', 'behind', 'near', 'far', 'nodate', 'done']);
  });
});

describe('todaySession', () => {
  it('adds reviews and the day\'s new terms, a minute a card', () => {
    expect(todaySession({ reviewDue: 2, perDay: 5, newAvailable: 40, newSeenToday: 0 })).toEqual({ reviews: 2, newTerms: 5, due: 7, minutes: 7, first: 'review' });
  });
  it('falls back to one lesson of new terms with no dated goal', () => {
    expect(todaySession({ reviewDue: 0, perDay: null, newAvailable: 40, newSeenToday: 0 }).newTerms).toBe(5);
  });
  it('takes off what was already met today and never goes below zero', () => {
    expect(todaySession({ reviewDue: 0, perDay: 4, newAvailable: 40, newSeenToday: 3 }).newTerms).toBe(1);
    const done = todaySession({ reviewDue: 0, perDay: 4, newAvailable: 40, newSeenToday: 9 });
    expect(done).toEqual({ reviews: 0, newTerms: 0, due: 0, minutes: 0, first: 'none' });
  });
  it('never promises more new terms than exist', () => {
    expect(todaySession({ reviewDue: 0, perDay: 8, newAvailable: 2, newSeenToday: 0 }).newTerms).toBe(2);
  });
});

describe('stored goals', () => {
  it('drops broken rows, unknown courses and duplicate ids', () => {
    const raw = JSON.stringify({ version: 1, goals: [
      { id: 'a', programId: 'pl300-power-bi', targetDate: '2026-12-20', startedOn: '2026-12-01', startMastered: 2, name: '  round two  ' },
      { id: 'a', programId: 'payer-pbm' },
      { id: 'b', programId: 'not-a-course' },
      { id: 'c', programId: 'payer-pbm', targetDate: 'soon' },
      null,
    ] });
    const goals = parseGoals(raw);
    expect(goals.map((g) => g.id)).toEqual(['a', 'c']);
    expect(goals[0]!.name).toBe('round two');
    expect(goals[1]!.targetDate).toBeNull();
  });
  it('reads nothing from junk', () => {
    expect(parseGoals('{')).toEqual([]);
    expect(parseGoals(null)).toEqual([]);
    expect(parseGoals('{"goals":"x"}')).toEqual([]);
  });
  it('makes a goal that starts today with the mastery it found', () => {
    const g = makeGoal({ programId: 'payer-pbm', targetDate: '2026-12-31', mastered: 3, today: '2026-12-08' });
    expect(g.startedOn).toBe('2026-12-08');
    expect(g.startMastered).toBe(3);
    expect(g.source).toBe('you');
  });
});

describe('readAscentPlan', () => {
  const plan = [
    { id: 'power-bi', name: 'Power BI Data Analyst', steps: [
      { title: 'Book the exam', state: 'todo' },
      { title: 'Study the four areas', jargon_program: 'pl300-power-bi', state: 'todo', available_from: '2026-12-10' },
    ] },
    { id: 'copilot-studio', name: 'Copilot Studio', steps: [
      { title: 'Finish the lab terms', jargon_program: 'copilot-studio-lab', state: 'done' },
      { title: 'Again', jargon_program: 'copilot-studio-lab' },
      { title: 'Unknown course', jargon_program: 'nope' },
    ] },
  ];
  it('keeps one link per jargon course', () => {
    const read = readAscentPlan(JSON.stringify(plan));
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    expect(read.links.map((l) => l.programId)).toEqual(['pl300-power-bi', 'copilot-studio-lab']);
    expect(read.links[0]).toMatchObject({ certName: 'Power BI Data Analyst', availableFrom: '2026-12-10', done: false });
    expect(read.links[1]!.done).toBe(true);
    expect(read.certs).toBe(2);
    expect(read.steps).toBe(5);
  });
  it('has a clear answer for every way the paste can be empty or wrong', () => {
    expect(readAscentPlan('')).toEqual({ ok: false, reason: 'empty' });
    expect(readAscentPlan('hello')).toEqual({ ok: false, reason: 'not-json' });
    expect(readAscentPlan('{"a":1}')).toEqual({ ok: false, reason: 'wrong-shape' });
    expect(readAscentPlan('[{"x":1}]')).toEqual({ ok: false, reason: 'wrong-shape' });
    const none = readAscentPlan(JSON.stringify([{ id: 'pmp', steps: [{ title: 'Apply' }] }]));
    expect(none.ok && none.links.length).toBe(0);
    expect(ascentReadMessage(none)).toMatch(/none of them point at a jargon course/);
  });
});

describe('pace counts terms started, not only mastered', () => {
  it('keeps a learner who does the daily share on pace before mastery catches up', () => {
    const ids = programTermIds('pl300-power-bi');
    const g = { id: 'g', programId: 'pl300-power-bi' as const, name: null, targetDate: '2026-12-20', startedOn: '2026-12-01', startMastered: 0, startStarted: 0, source: 'you' as const };
    const started = new Set(ids.slice(0, Math.ceil(ids.length * 0.5)));
    // Day 10 of 20, half the terms started, none mastered yet.
    expect(goalStatus(g, new Set(), '2026-12-11', started).state).toBe('on-pace');
    expect(goalStatus(g, new Set(), '2026-12-11', new Set()).state).toBe('behind');
  });

  it('reads the daily share and the pace chip off the same count', () => {
    const ids = programTermIds('pl300-power-bi');
    const g = goal({ targetDate: '2026-12-10' });
    // 3 study days left. Six terms are started and only one of them is mastered.
    const started = new Set(ids.slice(0, 6));
    const s = goalStatus(g, new Set(ids.slice(0, 1)), '2026-12-08', started);
    expect(s.started).toBe(6);
    expect(s.toStart).toBe(ids.length - 6);
    // The share divides what is left to START, not what is left to master.
    expect(s.perDay).toBe(Math.ceil((ids.length - 6) / 3));
    expect(s.perDay).not.toBe(Math.ceil((ids.length - 1) / 3));
    // Mastered still drives the progress bar.
    expect(s.mastered).toBe(1);
    expect(s.remaining).toBe(ids.length - 1);
  });

  it('asks for no new terms once every term is started, and is on pace with none mastered', () => {
    const ids = programTermIds('pl300-power-bi');
    const s = goalStatus(goal({ targetDate: '2026-12-17' }), new Set(), '2026-12-16', new Set(ids));
    expect(s.perDay).toBe(0);
    expect(s.state).toBe('on-pace');
    expect(s.remaining).toBe(ids.length);
  });

  it('measures the line from the terms already started when the goal was added', () => {
    const ids = programTermIds('pl300-power-bi');
    // Added with 10 started, 12 days into 20, still 10 started: the line asks for more.
    const lazy = goal({ startedOn: '2026-12-01', targetDate: '2026-12-20', startStarted: 10 });
    const started = new Set(ids.slice(0, 10));
    expect(10 + ((ids.length - 10) * 12) / 20).toBeGreaterThan(10 + 5);
    expect(goalStatus(lazy, new Set(), '2026-12-13', started).state).toBe('behind');
    // Control: the same count is on pace for a goal that began from nothing.
    const fresh = goal({ startedOn: '2026-12-01', targetDate: '2026-12-20', startStarted: 0 });
    expect(goalStatus(fresh, new Set(), '2026-12-13', started).state).toBe('on-pace');
  });

  it('reads a goal saved before the change and keeps its start count', () => {
    const [old] = parseGoals(JSON.stringify({ version: 1, goals: [{ id: 'a', programId: 'pl300-power-bi', targetDate: '2026-12-20', startedOn: '2026-12-01', startMastered: 4 }] }));
    expect(old!.startStarted).toBe(4);
    const g = makeGoal({ programId: 'payer-pbm', mastered: 2, started: 7, today: '2026-12-08' });
    expect(g.startStarted).toBe(7);
    expect(makeGoal({ programId: 'payer-pbm', mastered: 3, today: '2026-12-08' }).startStarted).toBe(3);
  });
});
