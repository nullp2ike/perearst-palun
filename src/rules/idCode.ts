// Eesti isikukood: GYYMMDDSSSC
// G = sugu + sajand (1/2 = 1800, 3/4 = 1900, 5/6 = 2000; paaritu = mees, paaris = naine)
// YYMMDD = sünnikuupäev, SSS = järjekorranumber, C = kontrollnumber

export type Sex = 'M' | 'N';

export interface ParsedIdCode {
  sex: Sex;
  birthDate: Date;
  checksumOk: boolean;
}

const W1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1];
const W2 = [3, 4, 5, 6, 7, 8, 9, 1, 2, 3];

export function checksum(first10: string): number {
  const d = first10.split('').map(Number);
  const sum = (w: number[]) => d.reduce((s, v, i) => s + v * w[i], 0) % 11;
  let c = sum(W1);
  if (c === 10) {
    c = sum(W2);
    if (c === 10) c = 0;
  }
  return c;
}

export function parseIdCode(code: string): ParsedIdCode | null {
  if (!/^\d{11}$/.test(code)) return null;
  const g = Number(code[0]);
  if (g < 1 || g > 6) return null;
  const century = 1800 + Math.floor((g - 1) / 2) * 100;
  const year = century + Number(code.slice(1, 3));
  const month = Number(code.slice(3, 5));
  const day = Number(code.slice(5, 7));
  const birthDate = new Date(Date.UTC(year, month - 1, day));
  if (birthDate.getUTCMonth() !== month - 1 || birthDate.getUTCDate() !== day) return null;
  return {
    sex: g % 2 === 1 ? 'M' : 'N',
    birthDate,
    checksumOk: checksum(code.slice(0, 10)) === Number(code[10]),
  };
}

/** Koostab kehtiva isikukoodi. date = 'YYYY-MM-DD'. */
export function makeIdCode(sex: Sex, date: string, serial = 123): string {
  const [y, m, d] = date.split('-').map(Number);
  const centuryIdx = Math.floor((y - 1800) / 100);
  const g = centuryIdx * 2 + (sex === 'M' ? 1 : 2);
  const first10 =
    String(g) +
    String(y % 100).padStart(2, '0') +
    String(m).padStart(2, '0') +
    String(d).padStart(2, '0') +
    String(serial).padStart(3, '0');
  return first10 + checksum(first10);
}

export function ageOn(birthDate: Date, on: Date): number {
  let age = on.getUTCFullYear() - birthDate.getUTCFullYear();
  const m = on.getUTCMonth() - birthDate.getUTCMonth();
  if (m < 0 || (m === 0 && on.getUTCDate() < birthDate.getUTCDate())) age--;
  return age;
}
