import { describe, expect, it } from 'vitest';
import { getDefaultScaffoldSpecV2 } from '../src/v2-scaffold-baseline.js';

describe('dsh-scaffold v2 template baseline', () => {
  it('targets dsh 0.3.0-rc.3, Cordis 4.2.1, volatile settings, and 5 locales', () => {
    const spec = getDefaultScaffoldSpecV2();
    expect(spec.dshVersion).toBe('0.3.0-rc.3');
    expect(spec.cordisVersion).toBe('4.2.1');
    expect(spec.locales).toHaveLength(5);
  });
});
