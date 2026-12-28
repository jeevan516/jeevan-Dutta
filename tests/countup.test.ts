import { describe, expect, it } from 'vitest';
import { wheelParts } from '../src/components/ui/CountUp';

describe('wheelParts', () => {
  it('turns each digit into a wheel and keeps other characters as text', () => {
    expect(wheelParts('0.852')).toEqual([
      { kind: 'digit', value: 0 },
      { kind: 'text', value: '.' },
      { kind: 'digit', value: 8 },
      { kind: 'digit', value: 5 },
      { kind: 'digit', value: 2 },
    ]);
  });

  it('keeps prefix and suffix characters as text', () => {
    expect(wheelParts('60%')).toEqual([
      { kind: 'digit', value: 6 },
      { kind: 'digit', value: 0 },
      { kind: 'text', value: '%' },
    ]);
  });

  it('returns nothing for an empty string', () => {
    expect(wheelParts('')).toEqual([]);
  });
});
