import { bank } from '../range/bank';
import type { Example } from './examples';
import { firstCases } from './firstCases';
import { rechecks } from './Recheck';
import { leadershipBank } from './leadershipBank';
import { populationBank } from './populationBank';
import { statisticsBank } from './statisticsBank';
import { improvementBank } from './improvementBank';
import { variants, type Topic } from './sequence';

export type Scenario = readonly [string, readonly [string, string, string, string], number, string];
const deeper: Record<Example['kind'], readonly Scenario[]> = {
  ...leadershipBank, ...populationBank, ...statisticsBank, ...improvementBank,
};

export function scenarios(topic: Topic): readonly Scenario[] {
  if (Object.prototype.hasOwnProperty.call(bank, topic)) return bank[topic];
  const key = topic as Example['kind'];
  return [firstCases[key], rechecks[key], ...deeper[key]];
}

// Stable while the learner considers a case. Reshuffle the choices on later passes.
export function question(topic: Topic, count: number) {
  const index = count % variants;
  const [prompt, choices, correct, why] = scenarios(topic)[index];
  const order = [0, 1, 2, 3];
  let seed = Array.from(topic + '/' + count).reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 2166136261);
  for (let i = 3; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { prompt, choices: order.map(i => choices[i]), correct: order.indexOf(correct), why, index };
}
