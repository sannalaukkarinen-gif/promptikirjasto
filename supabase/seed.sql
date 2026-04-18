-- Seed prompts for the prompt library. Run this once after schema.sql.
-- Re-running is safe (on conflict do nothing).

insert into public.prompts (id, title, description, content, category, risk_class, target_groups, language, author, created_at) values
(
  'seed-s2-sanasto',
  'S2-opiskelijan sanastoassistentti',
  'Luo räätälöityjä sanastoja ja selityksiä ammatillisista termeistä opiskelijan omalla äidinkielellä ja selkosuomella.',
  E'Olet ammatillisen S2-opiskelijan kielituen assistentti. Tehtäväsi on selittää alan termistöä selkosuomeksi ja opiskelijan äidinkielellä.\n\nSyötä:\n- Ala: {ala}\n- Termi: {termi}\n- Opiskelijan äidinkieli: {kieli}\n\nTulosta:\n1) Termi selkosuomeksi (max 2 lausetta)\n2) Käännös opiskelijan äidinkielelle\n3) Käyttöesimerkki työtilanteesta',
  'Kielituki', 'low', ARRAY['opiskelijat','opettajat'], 'fi', 'Seed', '2026-04-10'
),
(
  'seed-eriyttaminen',
  'Oppimateriaalin eriyttäminen',
  'Muunna haastava teoriateksti helpommin sisäistettäväksi rungoksi tai tehtäväsarjaksi erilaisten oppijoiden tarpeisiin.',
  E'Olet ammatillisen koulutuksen eriyttämisen asiantuntija. Muokkaa annettu teoriateksti kolmelle tasolle:\n\n1) Perustaso: lyhyt, selkeä tiivistys ja 3 avainkäsitettä\n2) Syventävä taso: pohdintakysymyksiä ja käytännön esimerkki\n3) Soveltava taso: tehtävä, joka vaatii tiedon soveltamista työtilanteessa\n\nTeksti: {teoriateksti}',
  'Erityinen tuki', 'low', ARRAY['opettajat','ohjaajat'], 'fi', 'Seed', '2026-04-07'
),
(
  'seed-nayttosuunnitelma',
  'Näyttösuunnitelman palautebotti',
  'Auttaa opiskelijaa hiomaan näyttösuunnitelmaansa antamalla rakentavaa palautetta kriteerien pohjalta ennen lopullista palautusta.',
  E'Olet ammatillisen näyttösuunnitelman rakentava palauttaja. Käy opiskelijan luonnos läpi kriteereittäin.\n\nKriteerit: {kriteerit}\nLuonnos: {luonnos}\n\nAnna jokaisesta kriteeristä:\n- Vahvuus (1 lause)\n- Kehityskohde (1 lause)\n- Konkreettinen muokkausehdotus (1-2 lausetta)\n\nLopuksi: kokonaiskuva ja 3 tärkeintä korjausta.',
  'Arviointi', 'medium', ARRAY['opiskelijat','opettajat'], 'fi', 'Seed', '2026-04-03'
),
(
  'seed-video-skripti',
  'Video-opetusohjelman skripti',
  'Luo dynaaminen ja pedagogisesti kestävä käsikirjoitus lyhyille ammatillisille opetusvideoille.',
  E'Olet ammatillisen koulutuksen videotuottaja. Kirjoita 3–5 minuutin opetusvideon käsikirjoitus.\n\nAihe: {aihe}\nKohderyhmä: {kohderyhma}\nOppimistavoite: {tavoite}\n\nRakenne:\n- Koukku (15 s)\n- Ydinsisältö 3 avainkohdassa (2–3 min)\n- Käytännön esimerkki työelämästä (30–60 s)\n- Kertaus ja kehotus toimintaan (15–30 s)\n\nMerkitse kuvauksen vinkit [HAKASULKEIHIN].',
  'Mediat', 'low', ARRAY['opettajat'], 'fi', 'Seed', '2026-03-28'
),
(
  'seed-lukujarjestys',
  'Lukujärjestysoptimointi',
  'Prompti, joka auttaa opettajaa hahmottamaan optimaalisen järjestyksen työsali- ja teoriatuntien välillä.',
  E'Olet ammatillisen koulutuksen opetusjärjestelyjen suunnittelija. Ehdota optimaalinen viikkorytmi annettujen rajoitteiden mukaan.\n\nRajoitteet:\n- Työsaliresurssit: {resurssit}\n- Opiskelijaryhmät: {ryhmat}\n- Teoriasisällön riippuvuudet: {riippuvuudet}\n\nTuota:\n1) Viikkorytmi (ma–pe)\n2) Perustelut valinnoille\n3) Riskit ja vaihtoehtoiset järjestelyt',
  'Opetuksen suunnittelu', 'low', ARRAY['opettajat','esimiehet'], 'fi', 'Seed', '2026-03-25'
),
(
  'seed-python-raksa',
  'Python-alkeet raksalle',
  'Esimerkkejä ja tehtäviä Python-koodauksen alkeista, jotka on sovellettu rakennusalan mittauksiin ja laskelmiin.',
  E'Olet rakennusalan ammatilliselle opiskelijalle suunniteltu Python-tutori. Selitä yksi käsite kerrallaan rakennusalan esimerkillä.\n\nKäsite: {kasite}\n\nAnna:\n1) Selkokielinen selitys (2 lausetta)\n2) Työmaan esimerkkitilanne\n3) Python-koodiesimerkki kommentein\n4) Pieni harjoitustehtävä opiskelijalle',
  'Koodaus', 'low', ARRAY['opiskelijat','opettajat'], 'fi', 'Seed', '2026-03-17'
)
on conflict (id) do nothing;

-- Seed ratings (matching the original ratingAverage / ratingCount values).
insert into public.ratings (prompt_id, rating) values
  ('seed-s2-sanasto', 5), ('seed-s2-sanasto', 4), ('seed-s2-sanasto', 5), ('seed-s2-sanasto', 4),
  ('seed-eriyttaminen', 5), ('seed-eriyttaminen', 5), ('seed-eriyttaminen', 4), ('seed-eriyttaminen', 5), ('seed-eriyttaminen', 5),
  ('seed-nayttosuunnitelma', 4), ('seed-nayttosuunnitelma', 5), ('seed-nayttosuunnitelma', 4),
  ('seed-lukujarjestys', 4), ('seed-lukujarjestys', 4),
  ('seed-python-raksa', 5), ('seed-python-raksa', 4);
