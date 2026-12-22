// Ingliskeelsed allikad (näha ainult ingliskeelses mängus): NHS-i lehed ja Eesti seaduste ametlikud tõlked.
// NHS on Briti tervishoid ja soovitused võivad Eesti omadest erineda, seepärast jääb Eesti allikas alati kõrvale.
// Iga leht on avatud ja pealkiri kontrollitud 22.12.2026. Pealkirjad on NHS-i omad ja neid ei tõlgita.
import type { GuideId } from './guides';

const NHS = {
  nohu: ['conditions/common-cold', 'Common cold'],
  gripp: ['conditions/flu', 'Flu'],
  kops: ['conditions/pneumonia', 'Pneumonia'],
  mandlid: ['conditions/tonsillitis', 'Tonsillitis'],
  kurk: ['symptoms/sore-throat', 'Sore throat'],
  kusi: ['conditions/urinary-tract-infections-utis', 'Urinary tract infections'],
  korv: ['conditions/ear-infections', 'Ear infections'],
  siinus: ['conditions/sinusitis-sinus-infection', 'Sinusitis'],
  roos: ['conditions/cellulitis', 'Cellulitis'],
  borrelioos: ['conditions/lyme-disease', 'Lyme disease'],
  hammustus: ['conditions/animal-and-human-bites', 'Animal and human bites'],
  koht: ['symptoms/diarrhoea-and-vomiting', 'Diarrhoea and vomiting'],
  toidumyrgitus: ['conditions/food-poisoning', 'Food poisoning'],
  vedelik: ['conditions/dehydration', 'Dehydration'],
  selg: ['conditions/back-pain', 'Back pain'],
  rohk: ['conditions/high-blood-pressure', 'High blood pressure'],
  diabeet: ['conditions/type-2-diabetes', 'Type 2 diabetes'],
  astma: ['conditions/asthma', 'Asthma'],
  kok: ['conditions/chronic-obstructive-pulmonary-disease-copd', 'COPD'],
  migreen: ['conditions/migraine', 'Migraine'],
  peavalu: ['symptoms/headaches', 'Headaches'],
  arevus: ['mental-health/conditions/generalised-anxiety-disorder-gad', 'Generalised anxiety disorder'],
  paanika: ['mental-health/conditions/panic-disorder', 'Panic disorder'],
  uni: ['conditions/insomnia', 'Insomnia'],
  apnoe: ['conditions/sleep-apnoea', 'Sleep apnoea'],
  alzheimer: ['conditions/alzheimers-disease', 'Alzheimer’s disease'],
  kaal: ['conditions/overweight-and-obesity', 'Overweight and obesity'],
  sunnimark: ['conditions/moles', 'Moles'],
  kontroll: ['tests-and-treatments/nhs-health-check', 'NHS Health Check'],
  reuma: ['conditions/rheumatoid-arthritis', 'Rheumatoid arthritis'],
  madaliiges: ['conditions/septic-arthritis', 'Septic arthritis'],
  infarkt: ['conditions/heart-attack', 'Heart attack'],
  alkohol: ['conditions/alcohol-use-disorder', 'Alcohol-use disorder'],
  virvendus: ['conditions/atrial-fibrillation', 'Atrial fibrillation'],
  sydapuudu: ['conditions/heart-failure', 'Heart failure'],
  insult: ['conditions/stroke', 'Stroke'],
  suits: ['live-well/quit-smoking', 'Quit smoking'],
  suitsRase: ['pregnancy/keeping-well/stop-smoking', 'Stop smoking in pregnancy'],
  luud: ['conditions/osteoporosis', 'Osteoporosis'],
  varfariin: ['medicines/warfarin', 'Warfarin'],
  ohatis: ['conditions/shingles', 'Shingles'],
  raud: ['conditions/iron-deficiency-anaemia', 'Iron deficiency anaemia'],
  kopsuvahk: ['conditions/lung-cancer', 'Lung cancer'],
  sapikivid: ['conditions/gallstones', 'Gallstones'],
  pimesool: ['conditions/appendicitis', 'Appendicitis'],
  pearinglus: ['conditions/vertigo', 'Vertigo'],
  kilpnaare: ['conditions/underactive-thyroid-hypothyroidism', 'Underactive thyroid'],
  pillid: ['contraception/methods-of-contraception/combined-pill', 'Combined pill'],
  ving: ['conditions/carbon-monoxide-poisoning', 'Carbon monoxide poisoning'],
  meningiit: ['conditions/meningitis', 'Meningitis'],
  depressioon: ['mental-health/conditions/depression-in-adults', 'Depression in adults'],
  toostress: ['every-mind-matters/lifes-challenges/work-related-stress', 'Work-related stress'],
  sunnitusjargne: ['mental-health/conditions/postnatal-depression', 'Postnatal depression'],
  soomine: ['mental-health/feelings-symptoms-behaviours/behaviours/eating-disorders/overview', 'Eating disorders'],
  enesevigastamine: ['mental-health/feelings-symptoms-behaviours/behaviours/self-harm', 'Self-harm'],
  suitsiid: ['mental-health/feelings-symptoms-behaviours/behaviours/help-for-suicidal-thoughts', 'Help for suicidal thoughts'],
  psuhhoos: ['mental-health/conditions/psychosis', 'Psychosis'],
  soltuvus: ['live-well/addiction-support/drug-addiction-getting-help', 'Drug addiction: getting help'],
  dementsus: ['conditions/dementia', 'Dementia'],
  uksildus: ['every-mind-matters/lifes-challenges/loneliness', 'Loneliness'],
} as const;
export type NhsId = keyof typeof NHS;
export interface SourceLink {
  url: string;
  label: string;
}

export const NHS_IDS = Object.keys(NHS) as NhsId[];
export const nhsLink = (id: NhsId): SourceLink => ({ url: `https://www.nhs.uk/${NHS[id][0]}/`, label: `NHS: ${NHS[id][1]}` });

/** Juhendi teemale vastav leht. Tühi: juhend on liiga lai (siis otsustab diagnoos või patsient) või on see seadus. */
export const GUIDE_NHS: Record<GuideId, NhsId[]> = {
  hingamis: [],
  viirus: ['nohu'],
  nahk: [],
  koht: ['koht'],
  selg: ['selg'],
  rohk: ['rohk'],
  diabeet: ['diabeet'],
  astma: ['astma'],
  kok: ['kok'],
  migreen: ['migreen'],
  arevus: ['arevus'],
  uni: ['uni'],
  malu: ['alzheimer'],
  kaal: ['kaal'],
  sunnimark: ['sunnimark'],
  kontroll: ['kontroll'],
  liiges: ['reuma'],
  taastus: ['infarkt'],
  alkohol: ['alkohol'],
  virvendus: ['virvendus'],
  sydapuudu: ['sydapuudu'],
  insult: ['insult'],
  tubakas: ['suits'],
  luud: ['luud'],
  infarkt: ['infarkt'],
  verevedeldi: ['varfariin'],
  ohatis: ['ohatis'],
  raud: ['raud'],
  kopsuvahk: ['kopsuvahk'],
  sapikivid: ['sapikivid'],
  pimesool: ['pimesool'],
  pearinglus: ['pearinglus'],
  kilpnaare: ['kilpnaare'],
  pillid: ['pillid'],
  ving: ['ving'],
  sepsis: ['meningiit'],
  juhiluba: [],
  relvaluba: [],
  toidukaitleja: [],
};

/** Lai juhend, aga diagnoos ütleb täpse haiguse. */
export const DIAGNOSIS_NHS: Partial<Record<string, NhsId>> = { kopsupoletik: 'kops', angiin: 'mandlid', gripp: 'gripp' };

/** Patsiendid, kelle haigus on juhendi teemast täpsem. Asendab juhendi lehe, mitte ei lisandu. */
export const CASE_NHS: Record<string, NhsId> = {
  'd5-lisete-hooldus': 'nohu',
  'd16-helin': 'kusi',
  'd16-arvi': 'kusi',
  'd17-kristiina': 'kurk',
  'alt17-elif': 'kurk',
  'd18-emma': 'korv',
  'd20-joonas': 'korv',
  'd22-urmet': 'siinus',
  'd25-evely': 'siinus',
  'd13-viive': 'borrelioos',
  'd17-sulev': 'borrelioos',
  'd20-rita': 'borrelioos',
  'd24-helmut': 'roos',
  'd27-mairi': 'hammustus',
  'd27-meinhard': 'hammustus',
  'd24-sigrid': 'vedelik',
  'd27-sander': 'toidumyrgitus',
  'd18-enno': 'peavalu',
  'd26-eerik': 'paanika',
  'd17-koit': 'apnoe',
  'd18-alar': 'madaliiges',
  'd18-teele': 'suitsRase',
};

/** Seaduste ametlikud tõlked: `consolide/current` avab alati kehtiva sõnastuse. */
export const LAW_EN: Partial<Record<GuideId, string>> = {
  juhiluba: 'https://www.riigiteataja.ee/en/eli/ee/526102026003/consolide/current#para101',
  relvaluba: 'https://www.riigiteataja.ee/en/eli/ee/522122023002/consolide/current#para35b1',
  toidukaitleja: 'https://www.riigiteataja.ee/en/eli/ee/511112014003/consolide/current#para13',
};
