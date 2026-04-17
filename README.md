# Ammatillisen koulutuksen promptikirjasto

Avoin, selainpohjainen promptikirjasto ammatillisen koulutuksen opettajille, ohjaajille ja opiskelijoille. Käyttäjät voivat selata, kopioida, ladata ja arvioida prompteja sekä lisätä omia.

- Kielet: suomi (oletus), englanti, ruotsi
- Ei kirjautumista
- Ei kuluta AI-tokeneita: pelkkä staattinen verkkosivu
- Vastuuhenkilö: Sanna Laukkarinen • Julkaistu 17.4.2026

## Käyttö

Käyttäjät voivat selata valmiita prompteja ja tallentaa omia selaimen muistiin (LocalStorage). Omat promptit näkyvät vain käyttäjän omassa selaimessa.

### Tietomalli (prompti)

Jokaisella promptilla on seuraavat kentät:

| Kenttä | Tyyppi | Kuvaus |
|---|---|---|
| `id` | string | Yksilöllinen tunniste |
| `title` | string | Otsikko |
| `description` | string | Lyhyt kuvaus |
| `content` | string | Itse prompti |
| `category` | enum | Esim. Kielituki, Arviointi, Koodaus |
| `riskClass` | `low` / `medium` / `high` | EU AI Act -henkinen riskiluokittelu |
| `targetGroups` | string[] | opiskelijat, opettajat, ohjaajat, tyoelama, esimiehet |
| `ratings` | number[] | Kaikki annetut tähtiarviot (1–5) |
| `ratingAverage` | number | Tähtien keskiarvo, **0 jos ei vielä arviointeja** |
| `ratingCount` | number | Arviointien määrä |
| `createdAt` | ISO-päivämäärä | Luontipäivä |
| `language` | `fi`/`en`/`sv` | Promptin kieli |
| `source` | `seed`/`local` | Onko prompti valmiiksi kirjastossa vai käyttäjän lisäämä |

Kun `ratingCount === 0`, UI näyttää tekstin **"Ei vielä arviointeja"** (tai valitulla kielellä vastaavan).

## Kehittäminen

Vaatimukset: Node.js 20+ ja npm.

```bash
npm install
npm run dev         # paikallinen kehityspalvelin http://localhost:3000
npm run lint        # TypeScript-tarkistus
npm run build       # tuotantobuild kansioon dist/
npm run preview     # esikatselu buildatusta versiosta
```

## Julkaisu (ilmainen)

Sovellus on puhdas staattinen sivusto, joka voidaan julkaista minkä tahansa ilmaisen staattisen sivujen palvelun kautta:

### GitHub Pages
1. Aja `npm run build`
2. Ota GitHub Pages käyttöön ja ohjaa se `dist/`-kansioon (esim. `gh-pages`-haaraan)

### Netlify / Vercel
1. Liitä repo palveluun
2. Asetukset:
   - Build command: `npm run build`
   - Publish directory: `dist`
3. Jokainen push pääbrancille päivittää sivun automaattisesti.

## Kirjaston ylläpito

### Uusien valmiiden promptien lisäys

Muokkaa tiedostoa `src/data/seedPrompts.ts`:

1. Lisää uusi objekti `SEED_PROMPTS`-listaan
2. Aseta `source: 'seed'`
3. Aseta `id` muotoon `seed-<jokin-yksilollinen>`
4. Tee pull request tai push — sivusto päivittyy automaattisesti

### Käännösten muokkaus

Kaikki UI-tekstit ovat tiedostossa `src/i18n/translations.ts`. Lisää uusi avain `fi`-objektiin ja käännös `en`- ja `sv`-objekteihin.

### Moderointisäännöt

Tiedostossa `src/utils/moderation.ts`:
- `BLOCKED_TERMS`: kielletyt termit (EU AI Actin mukaisesti mm. biometrinen tunnistus, sosiaalinen pisteytys)
- `EDU_KEYWORDS`: sanat jotka osoittavat opetusalaan kuuluvan kontekstin

## Tietokannan vaihto Supabase-taustaksi (tulevaisuudessa)

Pilottivaihe käyttää LocalStoragea (prompt-data säilyy käyttäjän omassa selaimessa). Kun haluat oikean jaetun tietokannan:

### 1. Luo Supabase-projekti (ilmainen)
1. Rekisteröidy [supabase.com](https://supabase.com)
2. Luo uusi projekti
3. Ota talteen projektin URL ja `anon`-avain

### 2. SQL-skeema
Aja Supabasen SQL-editorissa:

```sql
create table prompts (
  id text primary key,
  title text not null,
  description text not null,
  content text not null,
  category text not null,
  risk_class text not null check (risk_class in ('low','medium','high')),
  target_groups text[] not null,
  language text not null check (language in ('fi','en','sv')),
  source text not null default 'local',
  author text,
  created_at timestamptz not null default now()
);

create table ratings (
  id uuid primary key default gen_random_uuid(),
  prompt_id text not null references prompts(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  created_at timestamptz not null default now()
);

-- Näkymä joka laskee keskiarvon tietokantatasolla
create view prompts_with_ratings as
select
  p.*,
  coalesce(avg(r.rating), 0)::numeric(3,2) as rating_average,
  count(r.id) as rating_count
from prompts p
left join ratings r on r.prompt_id = p.id
group by p.id;

-- Julkinen luku, kontrolloitu kirjoitus (esimerkki)
alter table prompts enable row level security;
alter table ratings enable row level security;
create policy "public read prompts" on prompts for select using (true);
create policy "public insert prompts" on prompts for insert with check (true);
create policy "public read ratings" on ratings for select using (true);
create policy "public insert ratings" on ratings for insert with check (true);
```

### 3. Vaihda repository-toteutus
Koodissa UI ei tiedä, mistä data tulee. Ainoa muokattava tiedosto on `src/data/repository.ts`:

1. `npm install @supabase/supabase-js`
2. Luo `.env.local`:
   ```
   VITE_SUPABASE_URL=https://...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Korvaa `LocalStorageRepository` `SupabaseRepository`-luokalla, joka toteuttaa saman `PromptRepository`-rajapinnan (`list`, `create`, `remove`, `addRating`, `subscribe`). Kaikki muu koodi jää ennalleen.

## Saavutettavuus

- Ei 1 px -reunoja: erottelu värisävyllä ja välistyksellä
- Kaikki napit ja linkit tavoitettavissa näppäimistöllä
- `:focus-visible` -tyylitys kaikille interaktiivisille elementeille
- Vaihtoehtoiset tekstit kuvakkeille

## Lisenssi

Avoimeen opetuskäyttöön.
