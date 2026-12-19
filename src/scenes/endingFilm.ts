// Lõpufilm: iga lõpu lugu kolme-nelja animeeritud kaadrina enne lõpukaarti. Sama mängija mis sissejuhatusel.
// Kaadrid ja tekstid järgivad lõputeksti variante (`ENDINGS[id].variants`): sama lipp, sama eelisjärjekord.
import { shotAlone, shotAmbulance, shotAvatar, shotBank, shotBed, shotChairman, shotDrawer, shotEmpty, shotFerry, shotFlowers, shotHeadline, shotHospital, shotLast, shotLeave, shotMonday, shotNote, shotRepo, shotShop, shotSign, shotStamp, shotStreet, shotTakeover, shotVote, shotWait } from '../art/ending';
import { shotMap, shotToompea } from '../art/intro';
import { ENDINGS, endingVariant } from '../content/endings';
import { t } from '../i18n';
import { runFilm, type FilmShot } from './film';

/** Lõpu `id` film seisus, kus on seatud lipud `flags`. Tundmatu lõpp saab sama filmi mis `jatkub`. */
export function endingFilm(id: string, flags: string[] = []): FilmShot[] {
  const key = ENDINGS[id] ? id : 'jatkub';
  const v = endingVariant(ENDINGS[key], flags);
  switch (key) {
    case 'pankrot':
      return [
        { art: shotRepo(), caption: t('endfilm.pankrot.1'), sfx: 'knock' },
        { art: shotTakeover(), caption: t('endfilm.pankrot.2') },
        { art: shotFerry(), caption: t('endfilm.pankrot.3') },
      ];
    case 'labipolemine':
      return [
        { art: shotBed(), caption: t('endfilm.labipolemine.1') },
        { art: shotWait(), caption: t('endfilm.labipolemine.2') },
        { art: shotFlowers(), caption: t('endfilm.labipolemine.3'), sfx: 'door' },
      ];
    case 'litsents': {
      const bribe = v === 'audit_altkaemaks';
      return [
        { art: shotStamp(bribe), caption: t(bribe ? 'endfilm.litsents.1_altkaemaks' : 'endfilm.litsents.1'), sfx: 'stamp' },
        { art: shotHeadline(t(bribe ? 'art.headlineBribe' : 'art.headlineSafe')), caption: t(bribe ? 'endfilm.litsents.2_altkaemaks' : 'endfilm.litsents.2'), sfx: 'paper' },
        { art: shotTakeover(), caption: t(bribe ? 'endfilm.litsents.3_altkaemaks' : 'endfilm.litsents.3') },
      ];
    }
    case 'pere_lahkus':
      return [
        { art: shotLeave(), caption: t('endfilm.pere_lahkus.1'), sfx: 'door' },
        { art: shotNote(), caption: t('endfilm.pere_lahkus.2'), sfx: 'paper' },
        { art: shotAlone(), caption: t('endfilm.pere_lahkus.3') },
      ];
    case 'nimistu_kadunud':
      return [
        { art: shotStreet({ label: t('art.premium'), to: 'mega' }), caption: t('endfilm.nimistu_kadunud.1') },
        { art: shotAvatar(), caption: t('endfilm.nimistu_kadunud.2'), sfx: 'message' },
        { art: shotEmpty(), caption: t('endfilm.nimistu_kadunud.3') },
      ];
    case 'loobusid':
      return [
        { art: shotSign(), caption: t('endfilm.loobusid.1'), sfx: 'paper' },
        { art: shotBank(), caption: t('endfilm.loobusid.2'), sfx: 'message' },
        { art: shotTakeover(), caption: t('endfilm.loobusid.3') },
        { art: shotShop(), caption: t('endfilm.loobusid.4') },
      ];
    case 'piirang_jaab': {
      const refused = v === 'keeldus_loobumast';
      return [
        { art: shotVote(true), caption: t('endfilm.piirang_jaab.1'), sfx: 'gavel' },
        { art: shotChairman(refused), caption: t(refused ? 'endfilm.piirang_jaab.2_keeldus' : 'endfilm.piirang_jaab.2') },
        { art: shotMonday(), caption: t(refused ? 'endfilm.piirang_jaab.3_keeldus' : 'endfilm.piirang_jaab.3'), sfx: 'good' },
      ];
    }
    case 'piirang_jaab_labipolenud': {
      const sold = v === 'leida_myys';
      return [
        { art: shotVote(true), caption: t('endfilm.piirang_jaab_labipolenud.1'), sfx: 'gavel' },
        { art: shotAmbulance(), caption: t('endfilm.piirang_jaab_labipolenud.2') },
        { art: shotHospital(), caption: t('endfilm.piirang_jaab_labipolenud.3') },
        { art: shotMonday({ door: sold ? 'noor' : 'leida' }), caption: t(sold ? 'endfilm.piirang_jaab_labipolenud.4_leida_myys' : 'endfilm.piirang_jaab_labipolenud.4') },
      ];
    }
    case 'piirang_kaob': {
      const vote: FilmShot = { art: shotVote(false), caption: t('endfilm.piirang_kaob.1'), sfx: 'gavel' };
      // „Kaalusid" pakkumist ja nüüd müüsid: praksis saab roosa sildi.
      if (v === 'loobumine_kaalumisel') {
        return [
          vote,
          { art: shotSign(), caption: t('endfilm.piirang_kaob.2_muudud'), sfx: 'paper' },
          { art: shotTakeover(false), caption: t('endfilm.piirang_kaob.3_muudud') },
          { art: shotAvatar(), caption: t('endfilm.piirang_kaob.4_muudud'), sfx: 'message' },
        ];
      }
      const map: FilmShot = { art: shotMap(true), caption: t('endfilm.piirang_kaob.2') };
      if (v === 'keeldus_loobumast') return [vote, map, { art: shotDrawer(), caption: t('endfilm.piirang_kaob.3_keeldus'), sfx: 'paper' }];
      // Hilda ei saa moosi tuua, kui ta suri.
      const hilda = v !== 'hilda_suri';
      return [vote, map, { art: shotLast(hilda), caption: t(hilda ? 'endfilm.piirang_kaob.3' : 'endfilm.piirang_kaob.3_hilda_suri') }];
    }
    default: {
      // jatkub. Pakkumisele „ei" öelnud või vastamata jätnud arstil on filiaal üle tee ikka lahti.
      const open = v === 'keeldus_loobumast' || v === 'loobumine_kaalumisel';
      const s = v === 'keeldus_loobumast' ? '_keeldus' : v === 'loobumine_kaalumisel' ? '_kaalumisel' : '';
      return [
        { art: shotMonday({ snow: true }), caption: t(`endfilm.jatkub.1${s}` as 'endfilm.jatkub.1') },
        { art: shotStreet({ label: t('art.mega'), closed: !open, to: open ? 'mega' : 'you' }), caption: t(`endfilm.jatkub.2${s}` as 'endfilm.jatkub.2') },
        { art: shotToompea(), caption: t(open ? 'endfilm.jatkub.3_ohus' : 'endfilm.jatkub.3') },
      ];
    }
  }
}

export function runEndingFilm(root: HTMLElement, id: string, flags: string[] = []): Promise<void> {
  const good = (ENDINGS[id] ?? ENDINGS.jatkub).good;
  return runFilm(root, endingFilm(id, flags), { label: t('endfilm.label'), done: t('endfilm.done'), cls: `end-film ${good ? 'good' : 'bad'}` });
}
