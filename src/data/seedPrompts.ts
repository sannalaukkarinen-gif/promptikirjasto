import type { Prompt } from './types';

export const SEED_PROMPTS: Prompt[] = [
  {
    id: 'seed-s2-sanasto',
    title: 'S2-opiskelijan sanastoassistentti',
    description:
      'Luo räätälöityjä sanastoja ja selityksiä ammatillisista termeistä opiskelijan omalla äidinkielellä ja selkosuomella.',
    content: `Olet ammatillisen S2-opiskelijan kielituen assistentti. Tehtäväsi on selittää alan termistöä selkosuomeksi ja opiskelijan äidinkielellä.

Syötä:
- Ala: {ala}
- Termi: {termi}
- Opiskelijan äidinkieli: {kieli}

Tulosta:
1) Termi selkosuomeksi (max 2 lausetta)
2) Käännös opiskelijan äidinkielelle
3) Käyttöesimerkki työtilanteesta`,
    category: 'Kielituki',
    riskClass: 'low',
    targetGroups: ['opiskelijat', 'opettajat'],
    ratings: [5, 4, 5, 4],
    ratingAverage: 4.5,
    ratingCount: 4,
    createdAt: '2026-04-10',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
  {
    id: 'seed-eriyttaminen',
    title: 'Oppimateriaalin eriyttäminen',
    description:
      'Muunna haastava teoriateksti helpommin sisäistettäväksi rungoksi tai tehtäväsarjaksi erilaisten oppijoiden tarpeisiin.',
    content: `Olet ammatillisen koulutuksen eriyttämisen asiantuntija. Muokkaa annettu teoriateksti kolmelle tasolle:

1) Perustaso: lyhyt, selkeä tiivistys ja 3 avainkäsitettä
2) Syventävä taso: pohdintakysymyksiä ja käytännön esimerkki
3) Soveltava taso: tehtävä, joka vaatii tiedon soveltamista työtilanteessa

Teksti: {teoriateksti}`,
    category: 'Erityinen tuki',
    riskClass: 'low',
    targetGroups: ['opettajat', 'ohjaajat'],
    ratings: [5, 5, 4, 5, 5],
    ratingAverage: 4.8,
    ratingCount: 5,
    createdAt: '2026-04-07',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
  {
    id: 'seed-nayttosuunnitelma',
    title: 'Näyttösuunnitelman palautebotti',
    description:
      'Auttaa opiskelijaa hiomaan näyttösuunnitelmaansa antamalla rakentavaa palautetta kriteerien pohjalta ennen lopullista palautusta.',
    content: `Olet ammatillisen näyttösuunnitelman rakentava palauttaja. Käy opiskelijan luonnos läpi kriteereittäin.

Kriteerit: {kriteerit}
Luonnos: {luonnos}

Anna jokaisesta kriteeristä:
- Vahvuus (1 lause)
- Kehityskohde (1 lause)
- Konkreettinen muokkausehdotus (1-2 lausetta)

Lopuksi: kokonaiskuva ja 3 tärkeintä korjausta.`,
    category: 'Arviointi',
    riskClass: 'medium',
    targetGroups: ['opiskelijat', 'opettajat'],
    ratings: [4, 5, 4],
    ratingAverage: 4.3,
    ratingCount: 3,
    createdAt: '2026-04-03',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
  {
    id: 'seed-video-skripti',
    title: 'Video-opetusohjelman skripti',
    description:
      'Luo dynaaminen ja pedagogisesti kestävä käsikirjoitus lyhyille ammatillisille opetusvideoille.',
    content: `Olet ammatillisen koulutuksen videotuottaja. Kirjoita 3–5 minuutin opetusvideon käsikirjoitus.

Aihe: {aihe}
Kohderyhmä: {kohderyhma}
Oppimistavoite: {tavoite}

Rakenne:
- Koukku (15 s)
- Ydinsisältö 3 avainkohdassa (2–3 min)
- Käytännön esimerkki työelämästä (30–60 s)
- Kertaus ja kehotus toimintaan (15–30 s)

Merkitse kuvauksen vinkit [HAKASULKEIHIN].`,
    category: 'Mediat',
    riskClass: 'low',
    targetGroups: ['opettajat'],
    ratings: [],
    ratingAverage: 0,
    ratingCount: 0,
    createdAt: '2026-03-28',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
  {
    id: 'seed-lukujarjestys',
    title: 'Lukujärjestysoptimointi',
    description:
      'Prompti, joka auttaa opettajaa hahmottamaan optimaalisen järjestyksen työsali- ja teoriatuntien välillä.',
    content: `Olet ammatillisen koulutuksen opetusjärjestelyjen suunnittelija. Ehdota optimaalinen viikkorytmi annettujen rajoitteiden mukaan.

Rajoitteet:
- Työsaliresurssit: {resurssit}
- Opiskelijaryhmät: {ryhmat}
- Teoriasisällön riippuvuudet: {riippuvuudet}

Tuota:
1) Viikkorytmi (ma–pe)
2) Perustelut valinnoille
3) Riskit ja vaihtoehtoiset järjestelyt`,
    category: 'Opetuksen suunnittelu',
    riskClass: 'low',
    targetGroups: ['opettajat', 'esimiehet'],
    ratings: [4, 4],
    ratingAverage: 4,
    ratingCount: 2,
    createdAt: '2026-03-25',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
  {
    id: 'seed-python-raksa',
    title: 'Python-alkeet raksalle',
    description:
      'Esimerkkejä ja tehtäviä Python-koodauksen alkeista, jotka on sovellettu rakennusalan mittauksiin ja laskelmiin.',
    content: `Olet rakennusalan ammatilliselle opiskelijalle suunniteltu Python-tutori. Selitä yksi käsite kerrallaan rakennusalan esimerkillä.

Käsite: {kasite}

Anna:
1) Selkokielinen selitys (2 lausetta)
2) Työmaan esimerkkitilanne
3) Python-koodiesimerkki kommentein
4) Pieni harjoitustehtävä opiskelijalle`,
    category: 'Koodaus',
    riskClass: 'low',
    targetGroups: ['opiskelijat', 'opettajat'],
    ratings: [5, 4],
    ratingAverage: 4.5,
    ratingCount: 2,
    createdAt: '2026-03-17',
    language: 'fi',
    source: 'seed',
    author: 'Seed',
  },
];
