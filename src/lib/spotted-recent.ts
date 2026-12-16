import type { SpottedScanLogRow } from './database.types';

export type RecentSpottedScan = Pick<
  SpottedScanLogRow,
  | 'id'
  | 'scan_at'
  | 'total_words'
  | 'mastered_count'
  | 'learning_count'
  | 'unseen_count'
  | 'term_ids'
>;

export function recognizedTermCount(scan: RecentSpottedScan): number {
  return new Set(scan.term_ids ?? []).size;
}

export function describeRecentSpottedScan(scan: RecentSpottedScan): string {
  return [
    `${recognizedTermCount(scan)} recognized`,
    `${scan.mastered_count} mastered`,
    `${scan.unseen_count} new`,
  ].join(' · ');
}

// Keep only a bounded set of salted digests in page memory. Closing a scan
// should release the paste, even after two React effects claim it at once.
const claimedScanLogKeys = new Set<string>();
const MAX_RECENT_CLAIMS = 64;
let pageSalt: string | undefined;

export async function claimSpottedScanLog(userId: string, text: string): Promise<boolean> {
  const normalized = text.trim();
  if (!userId || !normalized || !globalThis.crypto?.subtle) return false;
  try {
    pageSalt ??= crypto.getRandomValues(new Uint32Array(4)).join('-');
    const bytes = new TextEncoder().encode(JSON.stringify([pageSalt, userId, normalized]));
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const key = new Uint8Array(hash).join('.');
    if (claimedScanLogKeys.has(key)) return false;
    if (claimedScanLogKeys.size >= MAX_RECENT_CLAIMS) {
      const oldest = claimedScanLogKeys.values().next().value;
      if (oldest !== undefined) claimedScanLogKeys.delete(oldest);
    }
    claimedScanLogKeys.add(key);
    return true;
  } catch {
    // History is optional. Never fall back to retaining the note.
    return false;
  }
}

export function _resetClaimedSpottedScanLogsForTest() {
  claimedScanLogKeys.clear();
  pageSalt = undefined;
}
