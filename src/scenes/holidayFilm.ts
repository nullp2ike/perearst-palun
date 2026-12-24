// Pühade film (jõulud, aastavahetus) kahe tööpäeva vahel. Sama mängija mis sissejuhatusel ja lõpufilmidel; iga kaadri
// variandi valivad mängija senised otsused (content/holidays.ts).
import { shotBottle, shotDoor, shotMaieXmas, shotMidnight, shotNewYearHome, shotPost, shotSanta, shotXmasHome, type HolidayFaces } from '../art/holidays';
import { childLook, doctorLook, partnerLook } from '../content/doctor';
import { holidayText, variantOf, type Holiday } from '../content/holidays';
import { t, type TKey } from '../i18n';
import type { GameState } from '../state/gameState';
import { runFilm, type FilmShot } from './film';

const ART: Record<string, (v: string, f: HolidayFaces) => string> = {
  'joulud.kodu': shotXmasHome,
  'joulud.mia': shotSanta,
  'joulud.maie': shotMaieXmas,
  'joulud.uks': shotDoor,
  'uusaasta.pudel': shotBottle,
  'uusaasta.post': shotPost,
  'uusaasta.kodu': shotNewYearHome,
  'uusaasta.kesk': shotMidnight,
};

export function holidayFilm(h: Holiday, s: GameState): FilmShot[] {
  const faces: HolidayFaces = { doctor: doctorLook(s.doctor), partner: partnerLook(s.doctor), child: childLook(s.doctor, s.family.childSick) };
  return h.shots.map((shot, i) => {
    const v = variantOf(shot, s);
    return { art: ART[`${h.id}.${shot.id}`](v.id, faces), caption: holidayText(h, shot, v, s), sfx: i ? 'whoosh' : 'gift' };
  });
}

export const runHolidayFilm = (root: HTMLElement, h: Holiday, s: GameState): Promise<void> =>
  runFilm(root, holidayFilm(h, s), { label: t(`holiday.${h.id}.label` as TKey), done: t('endfilm.done'), cls: 'holiday-film' });
