export type CertStudyState = {
  version: 1;
  track: 'aigp' | 'cphq';
  minutes: number;
  lessonId: string;
  stage: 'teach' | 'recall' | 'apply';
  recall?: string;
  apply?: string;
  paused?: boolean;
  mode?: 'study' | 'practice' | 'timed' | 'short';
  practiceIndex?: number;
  practiceAnswers?: Record<string, number>;
  updated: number;
};

const keyFor = (user: string) => 'jargon:cert-study:v1:' + user;

export function readCertStudy(user: string): CertStudyState | null {
  try {
    const raw = localStorage.getItem(keyFor(user));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CertStudyState;
    if (parsed?.version !== 1 || (parsed.track !== 'aigp' && parsed.track !== 'cphq')) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveCertStudy(user: string, state: CertStudyState) {
  try {
    localStorage.setItem(keyFor(user), JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
