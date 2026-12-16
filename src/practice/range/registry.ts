import { groups, cases } from '../catalog';
import { exampleForCase } from '../analytics/examples';

export type Area = { name: string; keys: string[] };
export const concept = (id: string) => exampleForCase(id)?.kind ?? id;
export const caseByKey = new Map(cases.map(c => [concept(c.id), c]));
export const title = (key: string) => {
  const item = caseByKey.get(key)!;
  return exampleForCase(item.id)?.title ?? item.title;
};

export const catalogAreas: Area[] = groups.map(g => ({ name: g.title, keys: g.items.map(c => concept(c.id)) }));
export function inScope(caseIds: readonly string[]) {
  const allowed = new Set(caseIds.map(concept));
  return catalogAreas.map(g => ({ name: g.name, keys: g.keys.filter(t => allowed.has(t)) })).filter(g => g.keys.length);
}

export function weave(areas: Area[]) {
  const out: string[] = [];
  const depth = Math.max(0, ...areas.map(a => a.keys.length));
  for (let i = 0; i < depth; i++) for (const area of areas) {
    if (area.keys[i]) out.push(area.keys[i]);
  }
  return out;
}
