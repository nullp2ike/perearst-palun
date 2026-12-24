// Mängu käigus ei näidata, mitu minutit tegevus võtab: mängija näeb seda kella pealt (docs/DESIGN.md).
import { expect, it } from 'vitest';
import { en } from '../src/i18n/en';
import { et } from '../src/i18n/et';

it('ükski nupp ega leht ei ütle tegevuse ajakulu', () => {
  for (const [lang, all] of Object.entries({ et, en }))
    for (const [key, text] of Object.entries(all)) {
      // Praksise täiendused on ostuleht, kus mängija võrdleb numbreid.
      if (!key.startsWith('inv.')) expect(/(\{\w+\}|\+\s?\d+)\s?min\b/.test(text), `${lang} ${key}`).toBe(false);
    }
});
