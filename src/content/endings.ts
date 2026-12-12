export interface Ending {
  title: string;
  text: string;
  good?: boolean;
}

export const ENDINGS: Record<string, Ending> = {
  pankrot: {
    title: 'Inkassaator koputab',
    text: 'Pank nõudis laenu sisse ja võttis praksise sisseseade. Ilma ruumide ja arvutiteta ei saanud sa nimistut teenindada ning pidid esitama loobumisavalduse. Tervisekassa andis nimistu ajutiselt asendajale: MegaKliinik AS. Õde Maie keeldus seal töötamast ja läks pensionile. Sina töötad nüüd Soome tervisekeskuses ja saadad koju raha.',
  },
  labipolemine: {
    title: 'Läbipõlemine',
    text: 'Ühel hommikul sa lihtsalt ei tõusnud voodist. Perearst ise vajas perearsti, aga lähim vaba aeg oli kolme nädala pärast. MegaKliinik saatis lilled ja valmis kirjutatud loobumisavalduse samas ümbrikus.',
  },
  litsents: {
    title: 'Litsents peatatud',
    text: 'Tervisekassa audit leidis liiga palju „loomingulisi" otsuseid. Terviseamet peatas su tegevusloa ja Tervisekassa lõpetas nimistu lepingu. Uue konkursi ajaks määrati ajutiseks asendajaks MegaKliinik AS. Oligarhi ajaleht kirjutas pealkirja: „Väikepraksised — kas tõesti ohutud?"',
  },
  pere_lahkus: {
    title: 'Tühi kodu',
    text: 'Kai võttis Mia ja kolis Tartusse ema juurde. Lauale jäi kiri: „Sa hoolid kõigist peale meie." Nimistu on sul alles. Õhtud on pikad.',
  },
  nimistu_kadunud: {
    title: 'Nimistu sulas',
    text: 'Patsiendid kolisid ükshaaval MegaKliiniku Premiumi, kus vastuvõtt on 7 minutit ja ekraanil naeratab avatar. Sinu nimistu jäi liiga väikeseks, et ära elada.',
  },
  loobusid: {
    title: 'Rikas ja tühi',
    text: 'Allkirjastasid loobumisavalduse. Laen on makstud, kontol on rohkem raha kui kunagi varem. Tervisekassa kuulutas nimistule välja konkursi: esimesele ei tulnud ühtegi kandidaati, teise võitja loobus enne alustamist. Seniks teenindab nimistut „ajutine asendaja" MegaKliinik AS. Kuu aega hiljem kohtad poes vanaproua Hilda, kes ütleb, et MegaKliiniku äpp ei saa tema häälest aru. Ta ei ole vihane. Ta on lihtsalt kurb.',
  },
  jatkub: {
    title: 'Esimene nädal on läbi',
    text: 'Sa pidasid vastu. Nimistu on sinu oma, MegaKliinik on tähele pannud, et sa ei loobu, ja Oligarhi ajaleht valmistab midagi ette. Riigikogus räägitakse omandipiirangu kaotamisest. Lugu jätkub…',
    good: true,
  },
};
