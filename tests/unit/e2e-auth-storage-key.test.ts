// Guard: no browser test may type the Supabase session storage key by hand.
// tests/e2e/supabase-local.ts owns it as AUTH_STORAGE_KEY. A hand-typed key
// that drifts from the dev server host leaves a spec signed out, and the
// failures read as unrelated timeouts.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const TESTS_DIR = path.resolve(__dirname, '..');
const OWNER = path.join(TESTS_DIR, 'e2e', 'supabase-local.ts');
const HAND_TYPED_KEY = /sb-[a-z0-9-]+-auth-token/;
const SOURCE_FILE = /\.(ts|tsx|js|mjs|cjs)$/;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (name === 'node_modules') return [];
    return statSync(full).isDirectory() ? sourceFiles(full) : SOURCE_FILE.test(name) ? [full] : [];
  });
}

describe('e2e auth storage key', () => {
  it('is typed only in tests/e2e/supabase-local.ts', () => {
    const files = sourceFiles(TESTS_DIR);
    const offenders = files.filter((f) => f !== OWNER && HAND_TYPED_KEY.test(readFileSync(f, 'utf8')));
    console.log(`e2e-auth-storage-key guard scanned ${files.length} files under tests/`);
    expect(files.length).toBeGreaterThan(10);
    expect(files).toContain(OWNER);
    expect(offenders.map((f) => path.relative(TESTS_DIR, f))).toEqual([]);
  });
});
