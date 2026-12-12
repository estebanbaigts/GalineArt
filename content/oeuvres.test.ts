import { describe, expect, it } from 'vitest';
import { prix } from './oeuvres';

describe('prix', () => {
  it('s’écrit à la française, avec des espaces insécables ordinaires', () => {
    expect(prix({ prix: 1250 })).toBe('1 250 €');
    expect(prix({ prix: 950 })).toBe('950 €');
  });

  it('n’emploie pas l’espace fine U+202F, absente des polices du site', () => {
    expect(prix({ prix: 2600 })).not.toContain(' ');
  });
});
