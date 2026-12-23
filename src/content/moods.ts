import type { Look, Mood, Stamp } from './types';

/**
 * Patsiendi meeleolu saabudes. Siin on ainult erandid: kahvatu patsient on vaikimisi `haige`, teised `rahulik`.
 * Meeleolu tohib tulla ainult sellest, mida patsient ise ütleb. Valetaja ei tohi ärev välja näha,
 * muidu annab nägu kontrolli tulemuse ära.
 */
export const MOODS: Record<string, Mood> = {
  // Rõõmsad
  'd2-liisa': 'roomus', 'd2-renate': 'roomus', 'd3-villem': 'roomus', 'd4-hilda': 'roomus', 'd4-jaanus-a': 'roomus',
  'd5-katlin-jalle': 'roomus', 'd5-kristjan': 'roomus', 'd6-ulo': 'roomus', 'd6-raivo': 'roomus', 'd6-jaanus': 'roomus',
  'd6-tiiu': 'roomus', 'd7-heino': 'roomus', 'd7-sandra': 'roomus', 'd8-asta': 'roomus', 'd9-urmas': 'roomus',
  'd10-villem': 'roomus', 'd12-asta': 'roomus', 'd12-vaike': 'roomus', 'd13-kart': 'roomus', 'd15-ilse': 'roomus',
  'd18-reet': 'roomus', 'd20-aino': 'roomus', 'd22-gert': 'roomus', 'd25-tiiu': 'roomus', 'd28-kersti': 'roomus',
  'd30-raivo': 'roomus', 'd6-igor': 'roomus', 'd19-javier': 'roomus',
  // Ärevad: ütlevad ise, et kardavad või muretsevad
  'd1-jaanus': 'arev', 'd5-mart': 'arev', 'd9-salme': 'arev', 'd10-riina': 'arev',
  'd11-allan': 'arev', 'd13-elmar': 'arev', 'd13-lembit': 'arev', 'd14-liis': 'arev', 'd14-milvi': 'arev',
  'd21-kadri': 'arev', 'd21-kirke': 'arev', 'd25-lembit': 'arev', 'd26-urmas': 'arev', 'd29-liis': 'arev',
  // Vihased
  'd4-ulle': 'vihane', 'd13-raivo': 'vihane', 'd24-ylo': 'vihane',
  // Kurvad või kurnatud
  'd1-rasmus': 'kurb', 'd4-gert': 'kurb', 'd4-jaanus-b': 'kurb', 'd8-pille': 'kurb', 'd13-kadri': 'kurb',
  'alt20-albert': 'kurb', 'alt20-marii': 'kurb', 'd24-helve': 'kurb', 'd26-kaire': 'kurb', 'd26-mihkel': 'kurb', 'd26-leelo': 'kurb',
};

export function moodOf(p: { id: string; look: Look }): Mood {
  return MOODS[p.id] ?? (p.look.pale ? 'haige' : 'rahulik');
}

/** Erandid: patsiendi vastus templile ei sobi vaikimisi reaktsiooniga (vt `reply`). */
export const REACTIONS: Record<string, Partial<Record<Stamp, Mood>>> = {
  // Tahtsidki avalduse tühistamist
  'd13-elmar': { keeldu: 'roomus', kinnita: 'vihane' },
  'd13-raivo': { keeldu: 'roomus', kinnita: 'vihane' },
  'd13-lembit': { keeldu: 'roomus', kinnita: 'kurb' },
  // Keeldumine tuli neile kasuks või ei riku tuju
  'd3-villem': { keeldu: 'rahulik' }, 'd5-katlin-jalle': { keeldu: 'roomus' }, 'd5-kristjan': { keeldu: 'roomus' },
  'd10-villem': { keeldu: 'rahulik' }, 'd11-allan': { keeldu: 'roomus' }, 'd13-kart': { keeldu: 'roomus' },
  'd14-liis': { keeldu: 'roomus' }, 'd14-milvi': { keeldu: 'rahulik' }, 'd16-kerli': { keeldu: 'rahulik' },
  'd21-margus': { keeldu: 'rahulik' }, 'd22-malle': { keeldu: 'roomus' }, 'd28-endel': { keeldu: 'roomus' },
  'd28-hilja': { keeldu: 'roomus' }, 'd29-marge': { keeldu: 'roomus' }, 'd29-kalle': { keeldu: 'roomus' },
  'd29-liis': { keeldu: 'roomus' }, 'd29-peeter': { keeldu: 'rahulik' }, 'd29-janar': { keeldu: 'roomus' },
  'd30-edgar': { keeldu: 'rahulik' }, 'd6-igor': { keeldu: 'roomus' }, 'd19-javier': { keeldu: 'roomus' },
  // Vihastavad
  'd2-endel': { keeldu: 'vihane' }, 'd4-endel-uuesti': { keeldu: 'vihane' }, 'd6-ulo': { keeldu: 'vihane' },
  'd7-asko': { keeldu: 'vihane' }, 'd8-asta': { keeldu: 'vihane' }, 'd10-helgi': { keeldu: 'vihane' },
  'd12-vaike': { keeldu: 'vihane' }, 'd13-kadri': { keeldu: 'vihane' }, 'd15-jaak': { keeldu: 'vihane' },
  'd18-arvo': { keeldu: 'vihane' }, 'd18-reet': { keeldu: 'vihane' }, 'd20-priidu': { keeldu: 'vihane' },
  'd21-sirje': { keeldu: 'vihane' }, 'd24-kaido': { keeldu: 'vihane' },
  // Leht käes, aga rõõmu pole
  'd5-lisete-kopsud': { kinnita: 'arev' }, 'd5-asta-kopsud': { kinnita: 'rahulik' }, 'd15-aivar': { kinnita: 'rahulik' },
};

/** Nägu pärast templit. Järgib patsiendi vastust, mitte seda, kas otsus oli õige. */
export function reactionTo(stamp: Stamp, p: { id: string; look: Look }): Mood {
  const special = REACTIONS[p.id]?.[stamp];
  if (special) return special;
  if (stamp === 'kiirabi') return 'arev';
  if (stamp === 'keeldu') return moodOf(p) === 'vihane' ? 'vihane' : 'kurb';
  // Haige, kes saadetakse edasi uuringule, on pigem rahulik kui rõõmus.
  return stamp === 'saatekiri' && p.look.pale ? 'rahulik' : 'roomus';
}
