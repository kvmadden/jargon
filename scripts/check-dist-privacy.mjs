#!/usr/bin/env node
// check-dist-privacy.mjs: fail the build when private strings land in dist/.
//
// Why: the browser bundle once shipped the substrate content deny-list and the
// whole project registry (employer, family and private
// collaboration names). Nothing failed, because nothing looked at the built
// output. This gate runs after `vite build`, so a leaking build never deploys.
//
// Terms are stored as SHA-256 hashes of normalized word n-grams, never as
// plaintext, so this file does not become one more copy of the list. The CLI reports counts
// and categories only. Paths and matched text can both contain private data.

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { TERM_HASHES } from './private-dist-terms.mjs'
export { TERM_HASHES }

// Generic shapes, safe to keep as plaintext.
export const PATTERNS = [
  ['org-unit', /\b(?:district|region)\s*#?\s*\d{1,3}\b/gi],
  ['private-registry', /\b(?:legacySourceApp|durableIds|canonicalIdentities)\b/g],
  ['content-deny-list', /\bDENY_PATTERNS\b/g],
]

const TEXT_EXT = new Set(['.js', '.mjs', '.cjs', '.css', '.html', '.json', '.map', '.webmanifest', '.svg', '.txt', '.xml', '.jsonl', '.csv', '.md', '.htm'])
const MAX_GRAM = 3
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

/** Scan one text. Returns hits with category, offset and hash prefix only. */
export function scanText(text, termHashes = TERM_HASHES) {
  const hits = []
  // Map encoded JS letters back to source offsets without evaluating source.
  const shifts = []
  let removed = 0
  const decoded = text.replace(/\\(?:u\{([\da-f]{1,6})\}|u([\da-f]{4})|x([\da-f]{2})|[nrtfvb])/gi,
    (match, point, unicode, hex, offset) => {
      const code = Number.parseInt(point || unicode || hex, 16)
      const char = code <= 0x10ffff ? String.fromCodePoint(code) : ' '
      removed += match.length - char.length
      shifts.push({ at: offset + match.length - removed, removed })
      return char
    })
  const sourceOffset = index => index + (shifts.findLast(change => change.at <= index)?.removed || 0)
  const lower = decoded.replace(/[A-Z]/g, char => char.toLowerCase())
  const words = [...lower.matchAll(/[a-z0-9]+/g)]
  for (let i = 0; i < words.length; i++) {
    let gram = ''
    for (let n = 0; n < MAX_GRAM && i + n < words.length; n++) {
      // n-grams only join words separated by whitespace, like real prose.
      if (n > 0) {
        const gap = lower.slice(words[i + n - 1].index + words[i + n - 1][0].length, words[i + n].index)
        if (!/^\s+$/.test(gap)) break
      }
      gram = n ? gram + ' ' + words[i + n][0] : words[i][0]
      const h = sha(gram)
      const category = termHashes.get(h)
      if (category) hits.push({ category, offset: sourceOffset(words[i].index), id: h.slice(0, 8) })
    }
  }
  for (const [category, re] of PATTERNS) {
    for (const m of decoded.matchAll(new RegExp(re.source, re.flags))) hits.push({ category, offset: sourceOffset(m.index), id: 'pattern' })
  }
  return hits
}

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) yield* walk(p)
    else if (e.isFile()) yield p
    else throw new Error('unexpected build entry')
  }
}

/** Scan a build directory. Throws if it holds no text assets (a vacuous pass is a fail). */
export function scanDir(dir, termHashes = TERM_HASHES) {
  const entries = [...walk(dir)]
  const files = entries.filter(file => TEXT_EXT.has(path.extname(file).toLowerCase()))
  if (!files.length) throw new Error(`no text assets under ${dir}`)
  const findings = []
  for (const entry of entries) {
    const file = path.relative(dir, entry)
    for (const hit of scanText(file, termHashes)) findings.push({ file, ...hit })
  }
  for (const file of files) {
    for (const hit of scanText(fs.readFileSync(file, 'utf8'), termHashes)) findings.push({ file: path.relative(dir, file), ...hit })
  }
  return { files: files.length, findings }
}

function main(argv) {
  const at = argv.indexOf('--dir')
  if (at !== -1 && (!argv[at + 1] || argv[at + 1].startsWith('--'))) return 2
  const dir = path.resolve(at < 0 ? 'dist' : argv[at + 1])
  const extra = new Map(TERM_HASHES)
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] !== '--extra-hash') continue
    const [hash, label] = (argv[++i] || '').split(':')
    if (!/^[a-f0-9]{64}$/.test(hash)) return 2
    extra.set(hash, label || 'extra')
  }
  let result
  try { result = scanDir(dir, extra) } catch {
    console.error('× dist privacy check could not run')
    return 2
  }
  if (!result.findings.length) {
    console.log(`✓ dist privacy check: ${result.files} assets clean`)
    return 0
  }
  console.error(`× dist privacy check: ${result.findings.length} private string(s) in the build (values withheld)`)
  for (const category of new Set(result.findings.map(f => f.category))) console.error(`  ${category}`)
  return 1
}

const isMain = () => { try { return fs.realpathSync(fileURLToPath(import.meta.url)) === fs.realpathSync(process.argv[1]) } catch { return false } }
if (process.argv[1] && isMain()) process.exitCode = main(process.argv.slice(2))
