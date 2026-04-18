-- Mallipromptit promptikirjastoon: yksi esimerkki per kategoria.
-- Aja tämä Supabasen SQL Editorissa schema.sql:n jälkeen.
--
-- HUOM: Tämä skripti tyhjentää ensin kaikki olemassa olevat promptit ja
-- arviot, ja lisää sen jälkeen 8 mallipromptia (yksi per kategoria) ilman
-- tähtiarvioita. Tarkoitettu kirjaston alkutilaksi pilottivaiheessa.

-- 1) Tyhjennä vanha mockup-data (ohita, jos tauluja ei ole vielä luotu)
do $$
begin
  if to_regclass('public.ratings') is not null then
    delete from public.ratings;
  end if;
  if to_regclass('public.prompts') is not null then
    delete from public.prompts;
  end if;
end $$;

-- 2) Lisää mallipromptit (yksi per kategoria)
insert into public.prompts (id, title, description, content, category, risk_class, target_groups, language, author, created_at) values
(
  'malli-kielituki',
  'Malliprompti: Selkokielinen termien selittäjä',
  'Malliprompti — muokkaa omaan käyttöön. Selittää alan termistöä selkosuomeksi ja antaa käännöksen opiskelijan äidinkielellä.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen S2-opiskelijan kielituen assistentti. Selitä alan termistöä selkosuomeksi ja opiskelijan äidinkielellä.\n\nSyötä:\n- Ala: {ala}\n- Termi: {termi}\n- Opiskelijan äidinkieli: {kieli}\n\nTulosta:\n1) Termi selkosuomeksi (max 2 lausetta)\n2) Käännös opiskelijan äidinkielelle\n3) Käyttöesimerkki työtilanteesta',
  'Kielituki', 'low', ARRAY['opiskelijat','opettajat'], 'fi', 'Malliprompti', now()
),
(
  'malli-erityinen-tuki',
  'Malliprompti: Oppimateriaalin eriyttäjä',
  'Malliprompti — muokkaa omaan käyttöön. Muuntaa haastavan teoriatekstin kolmelle vaikeustasolle erilaisten oppijoiden tarpeisiin.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen koulutuksen eriyttämisen asiantuntija. Muokkaa annettu teoriateksti kolmelle tasolle:\n\n1) Perustaso: lyhyt, selkeä tiivistys ja 3 avainkäsitettä\n2) Syventävä taso: pohdintakysymyksiä ja käytännön esimerkki\n3) Soveltava taso: tehtävä, joka vaatii tiedon soveltamista työtilanteessa\n\nTeksti: {teoriateksti}',
  'Erityinen tuki', 'low', ARRAY['opettajat','ohjaajat'], 'fi', 'Malliprompti', now()
),
(
  'malli-arviointi',
  'Malliprompti: Näyttösuunnitelman palautteenantaja',
  'Malliprompti — muokkaa omaan käyttöön. Antaa rakentavaa palautetta opiskelijan näyttösuunnitelmasta annettujen kriteerien perusteella.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen näyttösuunnitelman rakentava palauttaja. Käy opiskelijan luonnos läpi kriteereittäin.\n\nKriteerit: {kriteerit}\nLuonnos: {luonnos}\n\nAnna jokaisesta kriteeristä:\n- Vahvuus (1 lause)\n- Kehityskohde (1 lause)\n- Konkreettinen muokkausehdotus (1–2 lausetta)\n\nLopuksi: kokonaiskuva ja 3 tärkeintä korjausta.',
  'Arviointi', 'medium', ARRAY['opiskelijat','opettajat'], 'fi', 'Malliprompti', now()
),
(
  'malli-opetuksen-suunnittelu',
  'Malliprompti: Lukujärjestyksen optimointi',
  'Malliprompti — muokkaa omaan käyttöön. Auttaa opettajaa hahmottamaan optimaalisen viikkorytmin työsali- ja teoriatuntien välillä.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen koulutuksen opetusjärjestelyjen suunnittelija. Ehdota optimaalinen viikkorytmi annettujen rajoitteiden mukaan.\n\nRajoitteet:\n- Työsaliresurssit: {resurssit}\n- Opiskelijaryhmät: {ryhmat}\n- Teoriasisällön riippuvuudet: {riippuvuudet}\n\nTuota:\n1) Viikkorytmi (ma–pe)\n2) Perustelut valinnoille\n3) Riskit ja vaihtoehtoiset järjestelyt',
  'Opetuksen suunnittelu', 'low', ARRAY['opettajat','esimiehet'], 'fi', 'Malliprompti', now()
),
(
  'malli-opiskeluhuolto',
  'Malliprompti: Huolipuheen valmistelija opiskeluhuollolle',
  'Malliprompti — muokkaa omaan käyttöön. Auttaa opettajaa jäsentämään huolipuheenvuoron opiskeluhuoltoryhmälle pedagogisesti ja eettisesti.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen opettajan tukena toimiva valmistelija. Auta jäsentämään huolipuheenvuoro opiskeluhuoltoryhmälle.\n\nTaustatiedot (ÄLÄ käytä tunnistetietoja):\n- Yleinen tilannekuva: {tilanne}\n- Aiemmat tukitoimet: {tukitoimet}\n- Tavoite tapaamiselle: {tavoite}\n\nTuota:\n1) Tilanteen kuvaus 4–6 lauseessa (faktat ennen tulkintoja)\n2) Pedagogiset tukitoimet, jotka on jo kokeiltu\n3) Konkreettinen pyyntö tai ehdotus opiskeluhuoltoryhmälle\n4) Muistutus salassapidosta ja opiskelijan osallisuudesta',
  'Opiskeluhuolto', 'high', ARRAY['opettajat','ohjaajat'], 'fi', 'Malliprompti', now()
),
(
  'malli-digipedagogiikka',
  'Malliprompti: Digityökalun pedagoginen arvioija',
  'Malliprompti — muokkaa omaan käyttöön. Arvioi digityökalun soveltuvuutta opetukseen pedagogisesta, tietosuoja- ja saavutettavuusnäkökulmasta.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen koulutuksen digipedagogi. Arvioi annettu digityökalu opetuskäyttöön.\n\nTyökalu: {tyokalu}\nKäyttötarkoitus: {kayttotarkoitus}\nKohderyhmä: {kohderyhma}\n\nArvioi seuraavat kohdat:\n1) Pedagoginen soveltuvuus (mitä oppimista tukee, mitä ei)\n2) Saavutettavuus (kieli, näkö-, kuulo- ja motoriset esteet)\n3) Tietosuoja ja datan käsittely (sijainti, käyttöehdot, alaikäiset)\n4) Suositus: käytä / käytä rajatusti / älä käytä, ja perustelu',
  'Digipedagogiikka', 'medium', ARRAY['opettajat','esimiehet'], 'fi', 'Malliprompti', now()
),
(
  'malli-mediat',
  'Malliprompti: Opetusvideon käsikirjoittaja',
  'Malliprompti — muokkaa omaan käyttöön. Tuottaa pedagogisesti kestävän käsikirjoituksen lyhyelle ammatilliselle opetusvideolle.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatillisen koulutuksen videotuottaja. Kirjoita 3–5 minuutin opetusvideon käsikirjoitus.\n\nAihe: {aihe}\nKohderyhmä: {kohderyhma}\nOppimistavoite: {tavoite}\n\nRakenne:\n- Koukku (15 s)\n- Ydinsisältö 3 avainkohdassa (2–3 min)\n- Käytännön esimerkki työelämästä (30–60 s)\n- Kertaus ja kehotus toimintaan (15–30 s)\n\nMerkitse kuvauksen vinkit [HAKASULKEIHIN].',
  'Mediat', 'low', ARRAY['opettajat'], 'fi', 'Malliprompti', now()
),
(
  'malli-koodaus',
  'Malliprompti: Alakohtainen ohjelmoinnin tutori',
  'Malliprompti — muokkaa omaan käyttöön. Selittää ohjelmoinnin käsitteen yhdellä alakohtaisella esimerkillä ja antaa pienen harjoitustehtävän.',
  E'Malliprompti — muokkaa tarpeitasi vastaavaksi.\n\nOlet ammatilliselle opiskelijalle suunniteltu ohjelmoinnin tutori. Selitä yksi käsite kerrallaan opiskelijan oman alan esimerkillä.\n\nAla: {ala}\nKieli: {ohjelmointikieli}\nKäsite: {kasite}\n\nAnna:\n1) Selkokielinen selitys (2 lausetta)\n2) Alan työtilanteen esimerkki\n3) Koodiesimerkki kommentein\n4) Pieni harjoitustehtävä opiskelijalle',
  'Koodaus', 'low', ARRAY['opiskelijat','opettajat'], 'fi', 'Malliprompti', now()
);
