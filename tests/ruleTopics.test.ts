// Käsiraamatu filtrid: iga reegel peab olema mõnes teemas, muidu kaob ta teemafiltrist.
import { describe, expect, it } from 'vitest';
import { DAYS } from '../src/content/days';
import { RULE_TOPIC_KEYS, topicsOf } from '../src/content/ruleTopics';
import { et } from '../src/i18n/et';

describe('reeglite teemad', () => {
  it('igal reeglil on vähemalt üks teema', () => {
    for (const r of DAYS[DAYS.length - 1].rules) expect(topicsOf(r), r).not.toHaveLength(0);
  });

  it('teemadega võtmed on päris reeglid', () => {
    for (const k of RULE_TOPIC_KEYS) expect(et, k).toHaveProperty([k]);
  });
});
