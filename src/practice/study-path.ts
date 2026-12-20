// Only public catalog keys may survive sign-in. Never forward role data or arbitrary URLs.
export const careIds = [
  'mc-measures', 'mc-access', 'mc-pdc', 'mc-equity', 'mc-variation', 'mc-safety', 'mc-value',
] as const;
export const interviewTracks = [
  { id: 'access', title: 'commercialization & market access', keys: ['launch', 'customer-pbr', 'customer-time-to-fill', 'industry-buy-and-bill'] },
  { id: 'evidence', title: 'real-world evidence', keys: ['exam-real-world-evidence', 'industry-claims-history'] },
  { id: 'informatics', title: 'clinical informatics', keys: ['exam-fhir', 'systems-authorization', 'systems-cutover'] },
  { id: 'ai', title: 'AI evaluation & oversight', keys: ['ai-review', 'applied-holdout', 'applied-policy-sources'] },
  { id: 'operations', title: 'operations, finance & leadership', keys: ['economics', 'delivery', 'decision', 'ops-capacity'] },
] as const;
export type CareId = typeof careIds[number];
export type InterviewId = typeof interviewTracks[number]['keys'][number];
export type PracticeId = CareId | InterviewId;
export const interviewIds = interviewTracks.flatMap<InterviewId>(group => group.keys);
export const carePath = '/practice?path=managed-care';
export const interviewPath = '/practice?path=interview';
export const isCareCase = (key: string): key is CareId => careIds.some(id => id === key);
export const isInterviewCase = (key: string): key is InterviewId => interviewIds.some(id => id === key);

// Only fixed routes cross the sign-in boundary. A search may contain
// personal text, so no part of the original query is ever copied.
const certificates = ['all', 'AIGP', 'CPHQ', 'PMP', 'CSPO'];
const practiceStarts = new Map<string, string>([
  ...certificates.map((cert): [string, string] => ['cert-' + cert.toLowerCase(), '/practice?cert=' + cert]),
  ...certificates.filter(c=>c!=='all').map((cert): [string,string]=>['learn-'+cert.toLowerCase(),'/practice?cert='+cert+'&mode=learn']),
  ['aigp-diagnostic', '/practice?q=AIGP&set=diagnostic'],
  ['aigp-check', '/practice?q=AIGP&set=check'],
  ['cphq', '/practice?q=CPHQ'],
  ['cphq-test', '/practice?q=CPHQ&challenge=1'],
  ['aigp', '/practice?q=AIGP'],
  ['resume-test', '/practice?challenge=1&resume=1'],
  ['concepts', '/practice?concepts=1'],
  ['resume-mix', '/practice?mix=resume'],
  ['mix', '/practice?mix=1'],
]);

export function studyKey(pathname: string, search: string) {
  const params = new URLSearchParams(search);
  const path = params.get('path');
  if (pathname === '/practice' && (path === 'managed-care' || path === 'interview')) return path;
  if (pathname === '/practice') {
    const cert = certificates.find(c => c.toLowerCase() === params.get('cert')?.toLowerCase());
    if(cert && cert!=='all' && params.get('mode')==='learn') return 'learn-'+cert.toLowerCase();
    if (cert) return 'cert-' + cert.toLowerCase();
    if (params.get('challenge') === '1' && params.get('resume') === '1') return 'resume-test';
    if (params.get('mix') === 'resume') return 'resume-mix';
    if (params.get('q')?.trim().toLowerCase() === 'cphq') return params.get('challenge') === '1' ? 'cphq-test' : 'cphq';
    if (params.get('q')?.trim().toLowerCase() === 'aigp') {
      const set = params.get('set');
      return set === 'check' || set === 'diagnostic' ? 'aigp-' + set : 'aigp';
    }
    if (params.get('concepts') === '1') return 'concepts';
    if (params.get('mix') === '1' && !params.has('q')) return 'mix';
  }
  return [...careIds, ...interviewIds].find(id => pathname === '/practice/' + id);
}

export function studyDestination(search: string) {
  const key = new URLSearchParams(search).get('study');
  const start = key && practiceStarts.get(key);
  if (start) return start;
  if (key === 'managed-care') return carePath;
  if (key === 'interview') return interviewPath;
  if (key && isInterviewCase(key)) return '/practice/' + key + '?path=interview';
  return key && isCareCase(key) ? '/practice/' + key : '/home';
}

export function studySignIn(pathname: string, search: string) {
  const key = studyKey(pathname, search);
  return key ? '/?study=' + key : '/';
}

// Preserve only a recognized study key on the same origin after an email or OAuth round trip.
type StudyLocation = Pick<Location, 'search'> & Partial<Pick<Location, 'hash'>>;

export function studyAfterSignIn({ search, hash }: StudyLocation) {
  const web = studyDestination(search);
  return web === '/home' && hash?.startsWith('#/?study=') ? studyDestination(hash.slice(2)) : web;
}

export function studySignInReturn(location: StudyLocation & Pick<Location, 'origin'>) {
  const target = studyAfterSignIn(location);
  // A native wrapper can use a non-HTTP origin. Only keep a fixed, recognized key.
  const [pathname, search = ''] = target.split('?');
  return location.origin + studySignIn(pathname, search);
}
