// Maie ütleb päeva lõpu kellaaja õigesti ka siis, kui päev on lühem (viimane päev lõpeb kell 12).
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { DAY_LENGTH } from '../src/rules/session';
import { t } from '../src/i18n';
import { clockWords } from '../src/ui';

describe('kellaaeg sõnadega', () => {
  it('täistunnid sõnadega, muu numbritega', () => {
    expect(clockWords(DAY_LENGTH)).toBe('neli');
    expect(clockWords(420)).toBe('kolm');
    expect(clockWords(240)).toBe('kaksteist');
    expect(clockWords(450)).toBe('15:30');
  });

  it('viimase päeva lõpus öeldakse kell kaksteist, mitte neli', () => {
    const last = DAYS[DAYS.length - 1];
    const text = t('desk.closing', { time: clockWords(last.dayLength ?? DAY_LENGTH) });
    expect(text).toContain('Kell on kaksteist.');
    expect(text).not.toContain('neli');
  });
});
