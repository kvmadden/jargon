/// <reference types="node" />
// Regression guard for scripts/check-dist-privacy.mjs, the post-build gate that
// keeps private strings out of dist/. Every fixture here is synthetic. The real
// term list is hashed, so these tests plant made-up terms and register their
// hashes, then prove the gate finds them without ever printing them.
import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { PATTERNS, TERM_HASHES, scanDir, scanText } from '../../scripts/check-dist-privacy.mjs'

const SCRIPT = path.resolve(__dirname, '../../scripts/check-dist-privacy.mjs')
const sha = (s: string) => crypto.createHash('sha256').update(s).digest('hex')
// Synthetic only. These words name nobody.
const PLANTED_ONE = 'Quorvella'
const PLANTED_PHRASE = 'Brindlewick Ostrav Pell'
const synthetic = new Map([
  [sha('quorvella'), 'synthetic-name'],
  [sha('brindlewick ostrav pell'), 'synthetic-collab'],
])

const dirs: string[] = []
function distWith(files: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dist-privacy-'))
  dirs.push(dir)
  for (const [name, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
    fs.writeFileSync(path.join(dir, name), body)
  }
  return dir
}
afterEach(() => {
  for (const d of dirs.splice(0)) fs.rmSync(d, { recursive: true, force: true })
})

describe('dist privacy gate', () => {
  it('validates every supplied term hash and always checks generic patterns', () => {
    for (const [hash, category] of TERM_HASHES) {
      expect(hash).toMatch(/^[0-9a-f]{64}$/)
      expect(['employer', 'family', 'private-collab']).toContain(category)
    }
    expect(PATTERNS.length).toBeGreaterThan(0)
  })

  it('finds a planted word case-insensitively and reports offset, not value', () => {
    const text = `const a="ok";const b="${PLANTED_ONE.toUpperCase()} rules";`
    const hits = scanText(text, synthetic)
    expect(hits).toHaveLength(1)
    expect(hits[0]).toMatchObject({
      category: 'synthetic-name',
      offset: text.indexOf(PLANTED_ONE.toUpperCase()),
    })
    expect(JSON.stringify(hits).toLowerCase()).not.toContain(PLANTED_ONE.toLowerCase())
  })

  it('finds a planted multi-word phrase across any whitespace', () => {
    const hits = scanText(`notes:\`built for ${PLANTED_PHRASE.replace(/ /g, '\n  ')}\``, synthetic)
    expect(hits.map((h) => h.category)).toEqual(['synthetic-collab'])
  })

  it('finds a term right after a JS escape sequence', () => {
    const text = 'a="line one\\n' + PLANTED_ONE + ' and\\u2014' + PLANTED_ONE + '"'
    expect(scanText(text, synthetic)).toHaveLength(2)
  })

  it('checks escaped letters and keeps the original offset', () => {
    const text = String.raw`"\u0051uorvella" + "Quorv\x65lla"`
    expect(scanText(text, synthetic).map(hit => hit.offset)).toEqual([1, text.indexOf('Quorv')])
  })

  it('checks names and data files without disclosing paths in CLI output', () => {
    const dir = distWith({ [PLANTED_ONE + '.png']: 'image', 'assets/data.jsonl': PLANTED_ONE, 'index.html': 'ok' })
    const result = scanDir(dir, synthetic)
    expect(result.findings).toHaveLength(2)
    const run = spawnSync(process.execPath, [
      SCRIPT, '--dir', dir, '--extra-hash', sha('quorvella') + ':synthetic-name',
    ], { encoding: 'utf8' })
    expect(run.status).toBe(1)
    expect(run.stderr).not.toContain(PLANTED_ONE)
    expect(run.stderr).not.toContain(dir)
  })

  it('does not join words split by code punctuation', () => {
    expect(scanText('brindlewick.ostrav(pell)', synthetic)).toEqual([])
    expect(scanText('quorvellas and xquorvella', synthetic)).toEqual([])
  })

  it('flags generic org-unit, registry and deny-list shapes', () => {
    const cats = scanText('District 7 · {durableIds:{}} · DENY_PATTERNS', new Map()).map(
      (h) => h.category
    )
    expect(cats).toEqual(['org-unit', 'private-registry', 'content-deny-list'])
  })

  it('scans nested assets and skips binaries', () => {
    const dir = distWith({
      'index.html': '<p>fine</p>',
      'assets/a.js': `x="${PLANTED_ONE}"`,
      'assets/b.png': PLANTED_ONE,
    })
    const result = scanDir(dir, synthetic)
    expect(result.files).toBe(2)
    expect(result.findings.map((f) => f.file)).toEqual([path.join('assets', 'a.js')])
  })

  it('CLI fails a leaking build without printing the match', () => {
    const dir = distWith({
      'assets/index.js': `const credit="${PLANTED_PHRASE}";const who="${PLANTED_ONE}"`,
    })
    const run = spawnSync(
      process.execPath,
      [
        SCRIPT,
        '--dir',
        dir,
        '--extra-hash',
        `${sha('quorvella')}:synthetic-name`,
        '--extra-hash',
        `${sha('brindlewick ostrav pell')}:synthetic-collab`,
      ],
      { encoding: 'utf8' }
    )
    expect(run.status).toBe(1)
    const out = (run.stdout + run.stderr).toLowerCase()
    expect(out).toContain('values withheld')
    expect(out).toContain('synthetic-name')
    for (const word of [PLANTED_ONE, ...PLANTED_PHRASE.split(' ')])
      expect(out).not.toContain(word.toLowerCase())
  })

  it('CLI passes a clean build and refuses an empty one', () => {
    const clean = spawnSync(
      process.execPath,
      [SCRIPT, '--dir', distWith({ 'index.html': '<p>fine</p>' })],
      { encoding: 'utf8' }
    )
    expect(clean.status).toBe(0)
    const empty = spawnSync(process.execPath, [SCRIPT, '--dir', distWith({})], { encoding: 'utf8' })
    expect(empty.status).toBe(2)
  })
})
