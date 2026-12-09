// Reads the cert plan as Ascent prints it (`node daemon/ascent-certs.mjs --json`).
//
// Jargon's browser cannot read Ascent's database: it is a different project
// with its own sign-in. So the bridge in this pass is a pasted export. The
// reader keeps only what Jargon can act on, the steps that name a Jargon
// course, and says plainly when there is nothing to read.

import { asGuidedProgramId, type GuidedProgramId } from './guided-programs';
import { isDateKey } from './plan';

export interface AscentCourseLink {
  programId: GuidedProgramId;
  certName: string;
  stepTitle: string;
  /** The day Ascent says the step opens, when it has one. Not a deadline. */
  availableFrom: string | null;
  done: boolean;
}

export type AscentPlanRead =
  | { ok: true; links: AscentCourseLink[]; certs: number; steps: number }
  | { ok: false; reason: 'empty' | 'not-json' | 'wrong-shape' };

export function readAscentPlan(raw: string): AscentPlanRead {
  const text = (raw ?? '').trim();
  if (!text) return { ok: false, reason: 'empty' };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not-json' };
  }
  if (!Array.isArray(parsed)) return { ok: false, reason: 'wrong-shape' };

  const links: AscentCourseLink[] = [];
  const seen = new Set<GuidedProgramId>();
  let certs = 0;
  let steps = 0;
  for (const plan of parsed) {
    if (!plan || typeof plan !== 'object') continue;
    const p = plan as Record<string, unknown>;
    if (!Array.isArray(p.steps)) continue;
    certs += 1;
    const certName = typeof p.name === 'string' && p.name ? p.name : typeof p.id === 'string' ? p.id : 'credential';
    for (const step of p.steps) {
      if (!step || typeof step !== 'object') continue;
      steps += 1;
      const s = step as Record<string, unknown>;
      const programId = asGuidedProgramId(typeof s.jargon_program === 'string' ? s.jargon_program : null);
      if (!programId || seen.has(programId)) continue;
      seen.add(programId);
      links.push({
        programId,
        certName: certName.slice(0, 80),
        stepTitle: typeof s.title === 'string' ? s.title.slice(0, 160) : '',
        availableFrom: isDateKey(s.available_from) ? s.available_from : null,
        done: s.state === 'done' || s.done === true,
      });
    }
  }
  if (certs === 0) return { ok: false, reason: 'wrong-shape' };
  return { ok: true, links, certs, steps };
}

export function ascentReadMessage(read: AscentPlanRead): string {
  if (read.ok) {
    if (read.links.length === 0) {
      return `read ${read.certs} ${read.certs === 1 ? 'credential' : 'credentials'} and ${read.steps} steps. none of them point at a jargon course yet.`;
    }
    return `found ${read.links.length} ${read.links.length === 1 ? 'course' : 'courses'} in your ascent plan.`;
  }
  if (read.reason === 'empty') return 'nothing pasted yet.';
  if (read.reason === 'not-json') return "that isn't the ascent export. paste the whole thing, from the first [ to the last ].";
  return "that is json, but not the ascent cert plan.";
}
