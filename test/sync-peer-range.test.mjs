import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import { execFileSync } from 'node:child_process'
import { mkdtemp, writeFile, readFile, rm, mkdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import {
  rewritePeerRange,
  currentPeerRanges,
  rangeStatus,
  targetRange,
  parseRange,
  parseRangeSet,
  formatRangeSet,
} from '../scripts/sync-peer-range.mjs'

const TARGET = '>=0.1.0-rc.8 <0.2.0'
let dir

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'peer-range-'))
})

afterAll(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe('parseRange / rangeStatus / targetRange', () => {
  it('parses and classifies the four range states', () => {
    expect(parseRange(TARGET)).toEqual({ floor: '0.1.0-rc.8', upper: '0.2.0' })
    expect(rangeStatus('>=0.1.0-rc.8 <0.2.0', TARGET)).toBe('ok')
    expect(rangeStatus('>=0.1.1-rc.2 <0.2.0', TARGET)).toBe('ok-higher')
    expect(rangeStatus('>=0.1.0-rc.5 <0.2.0', TARGET)).toBe('drift-low')
    expect(rangeStatus('>=0.1.0-rc.8 <0.3.0', TARGET)).toBe('drift-upper')
    expect(rangeStatus('^0.1.0', TARGET)).toBe('unparseable')
  })

  it('compares numeric floors by semver rather than string order', () => {
    expect(rangeStatus('>=0.2.9 <0.3.0', '>=0.2.10 <0.3.0')).toBe('drift-low')
    expect(rangeStatus('>=0.2.11 <0.3.0', '>=0.2.10 <0.3.0')).toBe('ok-higher')
  })

  it('computes rewrite targets preserving a higher real floor', () => {
    expect(targetRange('>=0.1.0-rc.5 <0.2.0', TARGET)).toBe('>=0.1.0-rc.8 <0.2.0')
    expect(targetRange('>=0.1.1-rc.2 <0.2.0', TARGET)).toBe('>=0.1.1-rc.2 <0.2.0')
    expect(targetRange('>=0.1.0-rc.8 <0.3.0', TARGET)).toBe('>=0.1.0-rc.8 <0.2.0')
  })
})

describe('OR-form range sets', () => {
  const OR = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0'

  it('parses and re-renders the OR form', () => {
    expect(parseRangeSet(OR)).toEqual([
      { floor: '0.1.2-rc.1', upper: '0.2.0' },
      { floor: '0.1.5-alpha.1', upper: '0.2.0' },
    ])
    expect(formatRangeSet(parseRangeSet(OR))).toBe(OR)
    // the single-clause parser stays strict: OR form is not a single clause
    expect(parseRange(OR)).toBeNull()
  })

  it('tolerates whitespace variants but rejects a malformed clause', () => {
    expect(parseRangeSet('>=0.1.2-rc.1 <0.2.0||>=0.1.5-alpha.1 <0.2.0')).toHaveLength(2)
    expect(parseRangeSet('>=0.1.2-rc.1 <0.2.0 || ^0.1.5')).toBeNull()
  })

  it('classifies the OR form against itself and against the bare form', () => {
    expect(rangeStatus(OR, OR)).toBe('ok')
    // the historical bare range lost the 0.1.5 prerelease clause
    expect(rangeStatus('>=0.1.2-rc.1 <0.2.0', OR)).toBe('drift-low')
    // a per-package floor above every canonical floor is a real requirement
    expect(rangeStatus('>=0.1.5-rc.1 <0.2.0', OR)).toBe('ok-higher')
    // a different upper bound is still the version-lock break
    expect(rangeStatus('>=0.1.2-rc.1 <0.3.0 || >=0.1.5-alpha.1 <0.3.0', OR)).toBe('drift-upper')
  })

  it('rewrites a bare range to the full canonical clause set', () => {
    expect(targetRange('>=0.1.2-rc.1 <0.2.0', OR)).toBe(OR)
    expect(targetRange('>=0.1.1-rc.2 <0.2.0', OR)).toBe(OR)
  })

  it('merges per-tuple floors when clause counts differ (R3 fix)', () => {
    const THREE = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0'
    // the old two-clause canonical gains the new tuple clause
    expect(targetRange('>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0', THREE)).toBe(THREE)
    // a current two-clause range with a real higher floor keeps it while the
    // third clause is added - the old early return silently lost the rc.1
    expect(targetRange('>=0.1.2-rc.1 <0.2.0 || >=0.1.5-rc.1 <0.2.0', THREE)).toBe(
      '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-rc.1 <0.2.0 || >=0.1.6-0 <0.2.0',
    )
    // even a single-clause higher floor is preserved while the set is raised
    expect(targetRange('>=0.1.5-rc.1 <0.2.0', THREE)).toBe(
      '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-rc.1 <0.2.0 || >=0.1.6-0 <0.2.0',
    )
  })
})

describe('rewritePeerRange', () => {
  it('rewrites only dsh peer lines inside the peerDependencies block', () => {
    const text = [
      '{',
      '  "name": "demo",',
      '  "peerDependencies": {',
      '    "@deepseek-ai/dsh-session": ">=0.1.0-rc.5 <0.2.0",',
      '    "@deepseek-ai/dsh-tools": ">=0.1.1-rc.2 <0.2.0",',
      '    "zod": "^3.22.0"',
      '  },',
      '  "dependencies": {',
      '    "@deepseek-ai/dsh-other": ">=0.1.0-rc.5 <0.2.0"',
      '  }',
      '}',
      '',
    ].join('\n')
    const resolveRange = (key) => targetRange(key === '@deepseek-ai/dsh-tools' ? '>=0.1.1-rc.2 <0.2.0' : '>=0.1.0-rc.5 <0.2.0', TARGET)
    const { text: next, changed } = rewritePeerRange(text, resolveRange)
    expect(changed).toBe(1)
    expect(next).toContain('"@deepseek-ai/dsh-session": ">=0.1.0-rc.8 <0.2.0",')
    // higher floor key is left alone
    expect(next).toContain('"@deepseek-ai/dsh-tools": ">=0.1.1-rc.2 <0.2.0",')
    // outside the peer block nothing changes
    expect(next).toContain('"@deepseek-ai/dsh-other": ">=0.1.0-rc.5 <0.2.0"')
    expect(next).toContain('"zod": "^3.22.0"')
    expect(next).toContain('  "name": "demo",')
  })

  it('leaves text untouched when resolveRange returns null', () => {
    const text = '{\n  "peerDependencies": {\n    "@deepseek-ai/dsh-session": ">=0.1.0-rc.8 <0.2.0"\n  }\n}\n'
    const { text: next, changed } = rewritePeerRange(text, () => null)
    expect(changed).toBe(0)
    expect(next).toBe(text)
  })

  it('handles inline-empty and trailing-comma styles', () => {
    const inline = '{\n  "peerDependencies": {},\n  "name": "x"\n}\n'
    expect(rewritePeerRange(inline, () => TARGET).changed).toBe(0)
    const trailing = '{\n  "peerDependencies": {\n    "@deepseek-ai/dsh-a": ">=0.1.0-rc.5",\n  },\n  "x": 1\n}\n'
    const { text: next, changed } = rewritePeerRange(trailing, () => TARGET)
    expect(changed).toBe(1)
    expect(next).toContain('"@deepseek-ai/dsh-a": ">=0.1.0-rc.8 <0.2.0",')
  })
})

describe('currentPeerRanges', () => {
  it('returns only dsh-scoped peers', () => {
    const ranges = currentPeerRanges({
      peerDependencies: {
        '@deepseek-ai/dsh-session': '>=0.1.0-rc.8 <0.2.0',
        zod: '^3.0.0',
      },
    })
    expect([...ranges.keys()]).toEqual(['@deepseek-ai/dsh-session'])
    expect(ranges.get('@deepseek-ai/dsh-session')).toBe('>=0.1.0-rc.8 <0.2.0')
  })

  it('returns an empty map without peerDependencies', () => {
    expect(currentPeerRanges({}).size).toBe(0)
  })

  it('includes the bare @deepseek-ai/dsh host peer', () => {
    const ranges = currentPeerRanges({
      peerDependencies: { '@deepseek-ai/dsh': '>=0.2.0-0 <0.3.0' },
    })
    expect(ranges.get('@deepseek-ai/dsh')).toBe('>=0.2.0-0 <0.3.0')
  })
})

describe('CLI end-to-end', () => {
  it('reports drift without --write; --write adds the missing clauses and keeps a higher floor', async () => {
    const canonical = JSON.parse(
      await readFile(resolve(import.meta.dirname, '..', 'data', 'peer-range.json'), 'utf8'),
    ).canonicalRange
    // two-clause current with a real higher floor in the 0.1.5 tuple: the
    // rewrite must preserve it while adding every canonical clause it lacks
    const highFloor = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-rc.1 <0.2.0'
    const repoDir = join(dir, 'cli-repo')
    await mkdir(repoDir, { recursive: true })
    const pkg = join(repoDir, 'package.json')
    await writeFile(
      pkg,
      `{\n  "name": "cli-repo",\n  "peerDependencies": {\n    "@deepseek-ai/dsh-session": ">=0.1.0-rc.1 <0.2.0",\n    "@deepseek-ai/dsh-projection": "${highFloor}"\n  }\n}\n`,
    )
    const script = resolve(import.meta.dirname, '..', 'scripts', 'sync-peer-range.mjs')
    const report = execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8' })
    expect(report).toContain('cli-repo\tdrift')
    // both keys lack the 0.2 clauses the canonical range carries, so the upper
    // bound differs and the status is drift-upper rather than drift-low
    expect(report).toContain('@deepseek-ai/dsh-session: drift-upper')
    expect(report).toContain('@deepseek-ai/dsh-projection: drift-upper')
    const rewrite = execFileSync(process.execPath, [script, '--dir', dir, '--write'], { encoding: 'utf8' })
    expect(rewrite).toContain('rewritten (2 keys)')
    const after = await readFile(pkg, 'utf8')
    expect(after).toContain(`"@deepseek-ai/dsh-session": "${canonical}"`)
    // the higher 0.1.5 floor survives the rewrite, the missing 0.1.6/0.1.7/0.2
    // clauses are added, and the 0.2 clauses keep the canonical upper bound
    const projection = canonical.replace('>=0.1.5-alpha.1 <0.2.0', '>=0.1.5-rc.1 <0.2.0')
    expect(after).toContain(`"@deepseek-ai/dsh-projection": "${projection}"`)
    const second = execFileSync(process.execPath, [script, '--dir', dir], { encoding: 'utf8' })
    expect(second).toContain('cli-repo\tok (1 higher-floor)')
  })
})

describe('CLI write safety', () => {
  it('report shows hidden and unparseable entries; --write skips them and rewrites only drift in mixed repos', async () => {
    const canonical = JSON.parse(
      await readFile(resolve(import.meta.dirname, '..', 'data', 'peer-range.json'), 'utf8'),
    ).canonicalRange
    const base = await mkdtemp(join(tmpdir(), 'peer-range-safe-'))
    try {
      const hidden = join(base, '.hidden-repo')
      const unparseable = join(base, 'unparseable-repo')
      const mixed = join(base, 'mixed-repo')
      for (const d of [hidden, unparseable, mixed]) await mkdir(d, { recursive: true })
      const oldRange = '>=0.1.0-rc.1 <0.2.0'
      const exactArm = '0.3.0-alpha.1'
      await writeFile(join(hidden, 'package.json'), `{\n  "name": ".hidden-repo",\n  "peerDependencies": {\n    "@deepseek-ai/dsh-session": "${oldRange}"\n  }\n}\n`)
      await writeFile(join(unparseable, 'package.json'), `{\n  "name": "unparseable-repo",\n  "peerDependencies": {\n    "@deepseek-ai/dsh-session": "${exactArm}"\n  }\n}\n`)
      await writeFile(join(mixed, 'package.json'), `{\n  "name": "mixed-repo",\n  "peerDependencies": {\n    "@deepseek-ai/dsh-session": "${oldRange}",\n    "@deepseek-ai/dsh-tools": "${exactArm}"\n  }\n}\n`)
      const script = resolve(import.meta.dirname, '..', 'scripts', 'sync-peer-range.mjs')

      const report = execFileSync(process.execPath, [script, '--dir', base], { encoding: 'utf8' })
      expect(report).toContain('.hidden-repo\tdrift')
      expect(report).toContain('unparseable-repo\tdrift')
      expect(report).toContain('@deepseek-ai/dsh-session: unparseable (0.3.0-alpha.1)')
      expect(report).toContain('mixed-repo\tdrift')

      const write = execFileSync(process.execPath, [script, '--dir', base, '--write'], { encoding: 'utf8' })
      expect(write).toContain('.hidden-repo\tskipped (hidden dir)')
      expect(write).toContain('unparseable-repo\tskipped (unparseable range)')
      expect(write).toContain('mixed-repo\trewritten (1 keys)')
      expect(write).toContain('skipped unparseable: @deepseek-ai/dsh-tools: unparseable (0.3.0-alpha.1)')

      expect(await readFile(join(hidden, 'package.json'), 'utf8')).toContain(`"@deepseek-ai/dsh-session": "${oldRange}"`)
      expect(await readFile(join(unparseable, 'package.json'), 'utf8')).toContain(`"@deepseek-ai/dsh-session": "${exactArm}"`)
      const mixedAfter = await readFile(join(mixed, 'package.json'), 'utf8')
      expect(mixedAfter).toContain(`"@deepseek-ai/dsh-session": "${canonical}"`)
      expect(mixedAfter).toContain(`"@deepseek-ai/dsh-tools": "${exactArm}"`)

      const optIn = execFileSync(process.execPath, [script, '--dir', base, '--write', '--include-hidden'], { encoding: 'utf8' })
      expect(optIn).toContain('.hidden-repo\trewritten (1 keys)')
      expect(await readFile(join(hidden, 'package.json'), 'utf8')).toContain(`"@deepseek-ai/dsh-session": "${canonical}"`)
      expect(await readFile(join(unparseable, 'package.json'), 'utf8')).toContain(`"@deepseek-ai/dsh-session": "${exactArm}"`)
    } finally {
      await rm(base, { recursive: true, force: true })
    }
  })
})
