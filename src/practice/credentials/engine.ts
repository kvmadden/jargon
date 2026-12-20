export const skills = {
  'I.A': 'types of AI and harms',
  'I.B': 'roles and accountability',
  'I.C': 'policy and oversight',
  'II.A': 'privacy and individual rights',
  'II.B': 'existing laws',
  'II.C': 'AI-specific rules',
  'II.D': 'standards and frameworks',
  'III.A': 'design decisions',
  'III.B': 'data and evaluation',
  'III.C': 'release and maintenance',
  'IV.A': 'selection and architecture',
  'IV.B': 'impact and contracts',
  'IV.C': 'deployment and response',
} as const;
export const domains = {
  I: 'foundations',
  II: 'law and standards',
  III: 'development',
  IV: 'deployment and use',
} as const;
export type Domain = keyof typeof domains;
export type Skill = keyof typeof skills;
export const domain = (skill: Skill) => skill.split('.')[0] as Domain;
// Move a choice and the explanation for that exact choice together.
type Choice = [text: string, reason: string];
export type Draft = {
  skill: Skill;
  topic: string;
  prompt: string;
  choices: Choice[];
  lesson: string;
  source: string;
  passage?: string;
  probe?: boolean;
};
export type Item = Omit<Draft, 'choices'> & {
  key: number;
  options: string[];
  reasons: string[];
  why: string;
};
export type Form = { id: string; title: string; items: Item[]; split: boolean; seconds: number };
export function q(
  skill: Skill,
  topic: string,
  lesson: string,
  prompt: string,
  correct: string,
  b: Choice,
  c: Choice,
  d: Choice,
  why: string,
  source = '',
): Draft {
  return { skill, topic, lesson, prompt, choices: [[correct, why], b, c, d], source };
}
export function series(passage: string, ...items: Draft[]) {
  return items.map((it) => ({ ...it, passage }));
}
export function arrange(drafts: Draft[], order: string): Item[] {
  if (drafts.length !== order.length || /[^ABCD]/.test(order)) throw Error('check form length');
  return drafts.map((draft, i) => {
    const key = 'ABCD'.indexOf(order[i]!);
    const {
      choices: [answer, ...wrong],
      ...content
    } = draft;
    const choices = [...wrong.slice(i % 3), ...wrong.slice(0, i % 3)];
    choices.splice(key, 0, answer!);
    return {
      ...content,
      key,
      options: choices.map(([text]) => text),
      reasons: choices.map(([, reason]) => reason),
      why: answer![1],
    };
  });
}
export const tally = (items: Item[]) => [0, 1, 2, 3].map((k) => items.filter((it) => it.key === k).length);
export type Phase = 'first' | 'break' | 'second' | 'done';
export type Ink = { note?: string; strikes?: number[]; marked?: string[] };
export type Run = {
  simple?: boolean;
  ink: Record<number, Ink>;
  pad: string;
  id: string;
  phase: Phase;
  start: number;
  deadline: number;
  index: number;
  picks: number[];
  flag: number[];
  guess: number[];
  revision: number;
  spent: number;
};
export const part = (f: Form) => (f.split ? f.items.length / 2 : f.items.length);
export const lower = (f: Form, r: Run) => (r.phase === 'second' ? part(f) : 0);
export const upper = (f: Form, r: Run) => lower(f, r) + part(f);
export function createRun(f: Form, t: number): Run {
  return {
    ink: {},
    pad: '',
    id: f.id,
    phase: 'first',
    start: t,
    deadline: t + f.seconds * 1000,
    index: 0,
    picks: f.items.map(() => -1),
    flag: [],
    guess: [],
    revision: 1,
    spent: 0,
  };
}
function advance(f: Form, r: Run, t: number): Run {
  const phase = r.phase === 'first' && f.split ? 'break' : r.phase === 'break' ? 'second' : 'done';
  const spent =
    r.spent +
    (r.phase === 'break' ? 0 : Math.max(0, Math.min(f.seconds * 1000, t - r.deadline + f.seconds * 1000)));
  return {
    ...r,
    phase,
    spent,
    index: phase === 'second' ? part(f) : r.index,
    revision: r.revision + 1,
    deadline: phase === 'done' ? t : t + (phase === 'break' ? 900 : f.seconds) * 1000,
  };
}
export function reconcile(f: Form, r: Run, now: number): Run {
  let next = r;
  while (next.phase !== 'done' && now >= next.deadline) next = advance(f, next, next.deadline);
  return next;
}
export function lock(f: Form, r: Run, t: number) {
  const live = reconcile(f, r, t);
  return live === r && r.phase !== 'done' ? advance(f, r, t) : live;
}
export type Edit = { ink?: Ink; pad?: string; choice?: number; guess?: boolean; flag?: boolean; index?: number };
export function respond(f: Form, r: Run, t: number, e: Edit): Run {
  const live = reconcile(f, r, t);
  if (live !== r || r.phase === 'done' || r.phase === 'break') return live;
  const i = r.index,
    index = e.index ?? i;
  if (!Number.isInteger(index) || index < lower(f, r) || index >= upper(f, r)) return r;
  const picks = r.picks.slice();
  if (e.choice !== undefined) {
    if (!Number.isInteger(e.choice) || e.choice < 0 || e.choice > 3) return r;
    picks[i] = e.choice;
  }
  function set(xs: number[], yes?: boolean) {
    return yes === undefined ? xs : yes ? Array.from(new Set([...xs, i])) : xs.filter((x) => x !== i);
  }
  const ink = { ...r.ink };
  if (e.ink) ink[i] = { ...ink[i], ...e.ink };
  if (e.choice !== undefined) {
    ink[i] = { ...ink[i], strikes: ink[i]?.strikes?.filter((k) => k !== e.choice) };
  }
  if (e.ink?.strikes?.includes(picks[i]!)) picks[i] = -1;
  return {
    ...r,
    ink,
    pad: e.pad ?? r.pad,
    index,
    picks,
    flag: set(r.flag, e.flag),
    guess: set(r.guess, e.guess),
    revision: r.revision + 1,
  };
}
export function valid(f: Form, r: Run) {
  const inRange = (n: number) => Number.isInteger(n) && n >= 0 && n < f.items.length;
  return (
    r?.id === f.id &&
    (r.simple === undefined || typeof r.simple === 'boolean') &&
    typeof r.pad === 'string' &&
    r.ink &&
    typeof r.ink === 'object' &&
    Object.values(r.ink).every(
      (n) =>
        n &&
        typeof n === 'object' &&
        (n.note === undefined || typeof n.note === 'string') &&
        (n.strikes === undefined || Array.isArray(n.strikes)) &&
        (n.marked === undefined || Array.isArray(n.marked)),
    ) &&
    Number.isFinite(r.deadline) &&
    Number.isFinite(r.start) &&
    Number.isFinite(r.spent) &&
    r.spent >= 0 &&
    Number.isInteger(r.revision) &&
    ['first', 'done', ...(f.split ? ['break', 'second'] : [])].includes(r.phase) &&
    inRange(r.index) &&
    (r.phase === 'done' || (r.index >= lower(f, r) && r.index < upper(f, r))) &&
    Array.isArray(r.picks) &&
    r.picks.length === f.items.length &&
    r.picks.every((n) => Number.isInteger(n) && n >= -1 && n < 4) &&
    [r.flag, r.guess].every((xs) => Array.isArray(xs) && xs.every(inRange))
  );
}
export function evaluate(f: Form, r: Run) {
  const rows = f.items.map((it, i) => ({
    ...it,
    i,
    pick: r.picks[i],
    hit: r.picks[i] === it.key,
    unsure: r.guess.includes(i),
    blank: r.picks[i] === -1,
  }));
  const core = rows.filter((x) => !x.probe);
  const byDomain = (Object.keys(domains) as Domain[]).map((code) => {
    const part = core.filter((it) => domain(it.skill) === code);
    return { code, label: domains[code], n: part.length, right: part.filter((it) => it.hit).length };
  });
  const priorities = (Object.keys(skills) as Skill[])
    .map((skill) => {
      const section = rows.filter((it) => it.skill === skill);
      // Blanks reduce the raw result. They do not prove a knowledge gap.
      const missed = section.filter((it) => !it.hit && !it.blank);
      const shaky = section.filter((it) => it.hit && it.unsure);
      const review = [...missed, ...shaky];
      const weight = missed.length * 2 + shaky.length;
      const blocks = weight > 0 ? 1 + Number(weight >= 4) + Number(weight >= 8) : 0;
      return { skill, review, missed: missed.length, shaky: shaky.length, blocks, weight };
    })
    .filter((row) => row.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  return {
    rows,
    byDomain,
    priorities,
    blocks: priorities.reduce((sum, x) => sum + x.blocks, 0),
    total: core.length,
    score: core.filter((it) => it.hit).length,
    correct: rows.filter((it) => it.hit).length,
    uncertain: rows.filter((it) => it.hit && it.unsure).length,
    unanswered: rows.filter((it) => it.blank).length,
  };
}
