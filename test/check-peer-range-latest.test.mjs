import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import {
  parseVersion,
  compareVersions,
  satisfiesClause,
  satisfiesRange,
  suggestedClause,
} from '../scripts/check-peer-range-latest.mjs'

// Single-sourced from the file the tripwire reads: a literal here drifts the
// moment the canonical range gains a prerelease tuple, and the drift is exactly
// what this suite exists to notice.
const CANONICAL = JSON.parse(
  readFileSync(resolve(import.meta.dirname, '..', 'data', 'peer-range.json'), 'utf8'),
).canonicalRange

describe('parseVersion / compareVersions', () => {
  it('parses release and prerelease versions', () => {
    expect(parseVersion('0.1.5-rc.1')).toEqual({
      major: 0,
      minor: 1,
      patch: 5,
      prerelease: ['rc', '1'],
    })
    expect(parseVersion('1.2.3').prerelease).toEqual([])
    expect(parseVersion('not-a-version')).toBeNull()
  })

  it('orders by semver precedence, not by string', () => {
    expect(compareVersions('0.1.5-rc.1', '0.1.2-rc.1')).toBe(1)
    expect(compareVersions('0.1.5-alpha.1', '0.1.5-rc.1')).toBe(-1)
    expect(compareVersions('0.1.5-rc.1', '0.1.5')).toBe(-1) // prerelease < release
    expect(compareVersions('0.1.5-rc.10', '0.1.5-rc.9')).toBe(1) // numeric identifiers
    expect(compareVersions('0.1.5', '0.1.5')).toBe(0)
  })
})

describe('satisfiesClause', () => {
  it('applies the semver prerelease rule per tuple', () => {
    const clause = { floor: '0.1.2-rc.1', upper: '0.2.0' }
    expect(satisfiesClause('0.1.2-rc.1', clause)).toBe(true)
    expect(satisfiesClause('0.1.2', clause)).toBe(true)
    expect(satisfiesClause('0.1.5', clause)).toBe(true)
    // a prerelease of a DIFFERENT tuple is not admitted by this comparator set
    expect(satisfiesClause('0.1.5-rc.1', clause)).toBe(false)
    expect(satisfiesClause('0.1.3-alpha.1', clause)).toBe(false)
    // bounds
    expect(satisfiesClause('0.1.1', clause)).toBe(false)
    expect(satisfiesClause('0.2.0', clause)).toBe(false)
  })
})

describe('satisfiesRange', () => {
  it('admits every published version line through the canonical OR form', () => {
    expect(satisfiesRange('0.1.5-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.5-alpha.2', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.2-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.6', CANONICAL)).toBe(true)
  })

  it('admits the 0.1.6 tuple through its own -0 clause', () => {
    expect(satisfiesRange('0.1.6-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.6-alpha.0', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.6-alpha.2', CANONICAL)).toBe(true)
  })

  it('admits the 0.1.7 tuple through its own -0 clause (the current host line)', () => {
    expect(satisfiesRange('0.1.7-alpha.2', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.7-rc.1', CANONICAL)).toBe(true)
  })

  it('admits the 0.2 corridor through its own -0 clauses (the current host line)', () => {
    expect(satisfiesRange('0.2.0-rc.2', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.1-alpha.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.1-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.2-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.3-alpha.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.3-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.2.3', CANONICAL)).toBe(true)
  })

  it('admits the 0.3.0 alpha/rc/stable line and future 0.3.x stable releases', () => {
    expect(satisfiesRange('0.3.0-alpha.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.3.0-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.3.0-rc.2', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.3.0', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.3.1', CANONICAL)).toBe(true)
  })

  it('admits the 0.4 line but not future prerelease tuples or the 0.5 line', () => {
    expect(satisfiesRange('0.4.0-alpha.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.4.0-rc.1', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.4.0', CANONICAL)).toBe(true)
    expect(satisfiesRange('0.1.8-rc.1', CANONICAL)).toBe(false)
    expect(satisfiesRange('0.3.1-rc.1', CANONICAL)).toBe(false)
    expect(satisfiesRange('0.4.1-rc.1', CANONICAL)).toBe(false)
    expect(satisfiesRange('0.5.0-rc.1', CANONICAL)).toBe(false)
    expect(satisfiesRange('0.5.0', CANONICAL)).toBe(false)
  })

  it('rejects unparseable input instead of throwing', () => {
    expect(satisfiesRange('0.1.5-rc.1', '^0.1.0')).toBe(false)
    expect(satisfiesRange('nope', CANONICAL)).toBe(false)
  })
})

describe('suggestedClause', () => {
  it('proposes a -0 clause bounded by the highest canonical upper bound', () => {
    const singleUpper = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0'
    expect(suggestedClause('0.1.6-rc.1', singleUpper)).toBe('>=0.1.6-0 <0.2.0')
    // and the suggestion actually fixes the miss
    const fixed = `${singleUpper} || ${suggestedClause('0.1.6-rc.1', singleUpper)}`
    expect(satisfiesRange('0.1.6-rc.1', fixed)).toBe(true)
    expect(satisfiesRange('0.1.6-alpha.0', fixed)).toBe(true)
    expect(satisfiesRange('0.1.8-rc.1', fixed)).toBe(false)
  })

  it('keeps the historical max-upper suggestion when the version is below that ceiling', () => {
    const OLD = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0 || >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0 || >=0.2.2-0 <0.3.0'
    expect(suggestedClause('0.2.3-rc.1', OLD)).toBe('>=0.2.3-0 <0.3.0')
  })

  it('crosses the upper line when the missing tuple is on or beyond the current ceiling', () => {
    const OLD = '>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0 || >=0.1.7-0 <0.2.0 || >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0 || >=0.2.2-0 <0.3.0'
    // The old max upper was <0.3.0; reusing it for 0.3.0-rc.2 would create the
    // empty comparator set >=0.3.0-0 <0.3.0. The boundary fix suggests <0.4.0-0.
    const oldSuggestion = suggestedClause('0.3.0-rc.2', OLD)
    expect(oldSuggestion).toBe('>=0.3.0-0 <0.4.0-0')
    const oldFixed = `${OLD} || ${oldSuggestion}`
    expect(satisfiesRange('0.3.0-alpha.1', oldFixed)).toBe(true)
    expect(satisfiesRange('0.3.0-rc.2', oldFixed)).toBe(true)
    expect(satisfiesRange('0.3.0', oldFixed)).toBe(true)
    expect(satisfiesRange('0.4.0-rc.1', oldFixed)).toBe(false)

    // The 0.4 clause is already in CANONICAL; the next missing line is 0.5.0.
    expect(satisfiesRange('0.4.0-rc.1', CANONICAL)).toBe(true)
    const nextSuggestion = suggestedClause('0.5.0-rc.1', CANONICAL)
    expect(nextSuggestion).toBe('>=0.5.0-0 <0.6.0-0')
    const nextFixed = `${CANONICAL} || ${nextSuggestion}`
    expect(satisfiesRange('0.5.0-rc.1', nextFixed)).toBe(true)
    expect(satisfiesRange('0.5.0', nextFixed)).toBe(true)
    expect(satisfiesRange('0.6.0-rc.1', nextFixed)).toBe(false)

    // A future tuple on an already-covered line uses the current highest ceiling.
    expect(suggestedClause('0.3.1-rc.1', CANONICAL)).toBe('>=0.3.1-0 <0.5.0-0')
  })
})
