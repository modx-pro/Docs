/**
 * Check that for every Russian doc file (docs/..., excluding docs/en/)
 * there is a corresponding English file at docs/en/<same path>.
 * Usage:
 *   node scripts/check-docs-sync.mjs
 *   node scripts/check-docs-sync.mjs --changed
 *   node scripts/check-docs-sync.mjs --strict
 * --changed looks only at Russian files changed since the branch forked from the base
 * (origin/$GITHUB_BASE_REF in CI, $CHECK_BASE or origin/master locally):
 * a new, renamed or copied page without an English counterpart is reported, an edited page
 * whose English counterpart was not touched gets a warning.
 * Exit 1 only with --strict when EN files are missing; warnings never fail.
 */
import { join } from 'path'
import fg from 'fast-glob'
import { ROOT, changedMarkdownFiles } from './lib/git-changed.mjs'

const DOCS = join(ROOT, 'docs')
const DOCS_EN = join(ROOT, 'docs', 'en')
const changedOnly = process.argv.includes('--changed')
const strict = process.argv.includes('--strict')

const enFiles = new Set(fg.sync('**/*.md', { cwd: DOCS_EN }))
const ruPath = (file) => file.replace(/^docs\//, '')
const isRu = (file) => !file.startsWith('docs/en/')

let ruFiles = fg.sync('**/*.md', { cwd: DOCS, ignore: ['en/**'] })
if (changedOnly) {
  const added = changedMarkdownFiles('ACR').filter(isRu).map(ruPath)
  const touched = new Set(changedMarkdownFiles().map((f) => f.replace(/^docs\/en\//, 'en/')))
  const edited = changedMarkdownFiles('M').filter(isRu).map(ruPath)
    .filter((p) => enFiles.has(p) && !touched.has(`en/${p}`))
  for (const p of edited) {
    const message = `docs/${p} changed, docs/en/${p} did not: check whether the translation needs the same edit.`
    console.log(process.env.GITHUB_ACTIONS ? `::warning file=docs/${p}::${message}` : `Warning: ${message}`)
  }
  ruFiles = added
}

const missing = ruFiles.filter((p) => !enFiles.has(p))

if (missing.length === 0) {
  console.log(changedOnly
    ? `OK: all ${ruFiles.length} new Russian file(s) have EN counterparts.`
    : `OK: docs/en is in sync with docs/ (all ${ruFiles.length} files have EN counterparts).`)
  process.exit(0)
}

const header = 'Missing in docs/en (' + missing.length + ' file(s)):'
const lines = missing.map((p) => `  - ${p}`)
const paths = changedOnly ? ' ' + missing.map((p) => JSON.stringify(`docs/${p}`)).join(' ') : ''
const hint = `Run: node scripts/sync-docs-en.mjs${paths} to copy RU files to docs/en, then translate.`

if (strict) {
  console.error(header)
  lines.forEach((l) => console.error(l))
  console.error(`\n${hint}`)
  process.exit(1)
}

for (const p of missing) {
  const message = `Missing EN counterpart: docs/en/${p} (${hint})`
  console.log(process.env.GITHUB_ACTIONS ? `::warning file=docs/${p}::${message}` : `Warning: ${message}`)
}
console.log(`OK (non-strict): ${missing.length} file(s) missing EN counterpart; warnings emitted.`)
process.exit(0)
