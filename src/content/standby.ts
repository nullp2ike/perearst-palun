// Vaba aega ootavad kõrvaltegelased: päeva enda patsiendid, kelle mure on tavaline ja kellele pole tänaseks aega lubatud.
// Maie kutsub nad sisse esimesena, kui arst jõuab (src/rules/sameDay.ts). Kui ei jõua, leiab ta neile karistuseta
// hilisema aja. Nii mahub päev kella kaheni ka rahulikul lugejal, aga kiire arst näeb kõiki.
// Siia ei sobi: loo tegelased, tõendid, mida kelleltki teiselt ei saa, lipud (v.a Andres: tema lipp toob ainult analüüsi vastuse, mis muidu jääb tulemata), KIIRABI ega kopsupõletik (tests/standby.test.ts kontrollib).
import type { PatientCase } from './types';

export const STANDBY: ReadonlySet<string> = new Set([
  'd2-karl', 'd3-anu', 'd4-gert', 'd4-piret', 'd5-mart', 'd5-siiri', 'd5-kristjan',
  'd6-marju', 'd6-sirje', 'd7-sandra', 'd7-lea', 'd8-kristo', 'd8-pille', 'd9-andres', 'd9-salme', 'd9-meelis', 'd10-ott', 'd10-eha', 'd10-helgi',
  'd11-anneli', 'd12-siim', 'd12-kaja', 'd12-katre', 'd12-tarmo', 'd13-lembit', 'd13-viive', 'd14-milvi', 'd14-kaarel',
  'd15-egle', 'd15-jaak', 'd15-sten', 'd16-hugo', 'd16-rando', 'd16-peep', 'd16-signe', 'd17-mirtel', 'd17-sade', 'd17-ylle', 'd18-reet', 'd18-hannes', 'd18-arvo', 'd19-aare', 'd19-merle', 'd20-johanna', 'd20-raul', 'd20-eve',
  'd21-margus', 'd21-sirje', 'd21-toomas', 'd21-kirke', 'd22-anu', 'd22-malle', 'd22-mati', 'd23-piia', 'd23-siim', 'd24-kaido', 'd24-andres', 'd25-maarja', 'd25-kalju',
  'd26-rauno', 'd26-ingrid', 'd26-leelo', 'd27-anneli', 'd27-raimo', 'd27-gretel', 'd27-egle', 'd28-mart', 'd28-hilja', 'd28-kersti',
]);

/** Peaaegu tühjal päeval saavad ka nemad kohe aja: ootama jäävad nad ainult siis, kui ajaga patsiente on vähemalt nii palju. */
export const MIN_BOOKED = 3;

/** Varupatsient ootab samamoodi nagu see, keda ta asendab. */
export const isStandby = (c: PatientCase): boolean => STANDBY.has(c.alternateOf ?? c.id);
