export interface DistPrivacyHit { category: string; offset: number; id: string }
export const TERM_HASHES: Map<string, string>
export const PATTERNS: Array<[string, RegExp]>
export function scanText(text: string, termHashes?: Map<string, string>): DistPrivacyHit[]
export function scanDir(dir: string, termHashes?: Map<string, string>): { files: number; findings: Array<DistPrivacyHit & { file: string }> }
