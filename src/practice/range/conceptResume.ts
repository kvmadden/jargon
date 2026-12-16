// One bookmark per path, most recently used first. Do not persist a learner's
// text, displayed examples, candidate options or other transient input.
export type ConceptResume = {
  course: string;
  ids: string[];
  continuous: boolean;
  current: string;
  turn: number;
  last: string;
  retry: string[];
  committed: boolean;
};

const key = (user: string) => 'jargon:practice:concept:v1:' + JSON.stringify(user);
const limit = 48;
const validId = (id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 160;

function valid(s: ConceptResume): boolean {
  if (!s || !validId(s.course) || typeof s.continuous !== 'boolean' ||
      !Number.isSafeInteger(s.turn) || s.turn < 0 || s.turn > 1e9 ||
      typeof s.committed !== 'boolean' || !Array.isArray(s.ids) || !s.ids.length ||
      s.ids.length > 512 || !s.ids.every(validId) || !Array.isArray(s.retry)) return false;
  const ids = new Set(s.ids);
  return ids.size === s.ids.length && ids.has(s.current) && (s.last === '' || ids.has(s.last)) &&
    (s.continuous || s.ids[s.turn] === s.current) &&
    s.retry.length <= ids.size && new Set(s.retry).size === s.retry.length &&
    s.retry.every(id => ids.has(id) && (s.continuous || s.ids.indexOf(id) < s.turn + Number(s.committed)));
}

function readAll(user: string): ConceptResume[] {
  if (!user) return [];
  try {
    const rows = JSON.parse(localStorage.getItem(key(user)) ?? '[]');
    return Array.isArray(rows) ? rows.slice(0, limit).filter(valid) : [];
  } catch { return []; }
}

export function bookmarkedCourses(user: string) {
  return new Set(readAll(user).map(row => row.course));
}

export function readConceptResume(user: string, course?: string) {
  return readAll(user).find(row => !course || row.course === course);
}

export function saveConceptResume(user: string, course: string, next?: ConceptResume) {
  if (!user || (next && (next.course !== course || !valid(next)))) return false;
  try {
    const rows = readAll(user).filter(row => row.course !== course);
    if (next) rows.unshift(next);
    if (rows.length) localStorage.setItem(key(user), JSON.stringify(rows.slice(0, limit)));
    else localStorage.removeItem(key(user));
    return true;
  } catch { return false; }
}
