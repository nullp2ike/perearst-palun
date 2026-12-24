// Nimed õhtustes lugudes: kaart „Päeva sündmused" näitab iga loo esimest nime rasvaselt, et lehte saaks silmaga üle käia.
import { t } from '../i18n';
import { ARCS } from './arcs';
import { DAYS } from './days';
import { DATE_CALL_IDS } from './dateCalls';

/** Tegelased, keda lood nimetavad ka ainult eesnimega. */
const SHORT = ['Maie', 'Kai', 'Mia', 'Ats', 'Kertu', 'Kristjan', 'Leida', 'Triin', 'Tanel', 'Kärt', 'Allan', 'Kalev', 'Endel', 'Hilda', 'Urmas', 'Asta', 'Raivo', 'Villem', 'Elmar', 'Lisete', 'Leo', 'Maret'];

const full = [...DAYS.flatMap((d) => [...d.patients, ...(d.alternates ?? [])].map((p) => p.name)), ...ARCS.map((a) => a.who), ...DATE_CALL_IDS.map((id) => t(`kp.${id}.who`))].filter((x) => x.includes(' '));
const firsts = [...new Set(full.map((x) => x.split(' ')[0]))].sort((a, b) => b.length - a.length);
// Eesnimi + suure algustähega sõna (perekonnanimi käändes: „Ants Mäe", „Virve Allaselt"), doktor Kuusk või tuntud eesnimi üksi („Maiele").
const PERSON = new RegExp(`(?<!\\p{L})(?:(?:${firsts.join('|')}) (?!Mega)\\p{Lu}[\\p{L}-]+|(?:[Dd]oktor|Dr\\.?) \\p{Lu}\\p{L}+(?: (?!Mega)\\p{Lu}\\p{L}+)?|(?:${SHORT.join('|')})(?:le|lt|ga|l|t|s)?)(?!\\p{L})`, 'u');
const MEGA = /(?<!\p{L})Mega(?:Kliini|Clinic|Äp|App|Apte|Pharmacy)\p{L}*/u;

/** Loo esimene inimene; kui inimest pole, siis MegaKliinik. */
export const nameIn = (text: string): string | undefined => (PERSON.exec(text) ?? MEGA.exec(text))?.[0];
