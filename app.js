/* ============================================================
   OpiNyt – app.js
   Search logic + mock course data
   ============================================================ */

// ── THEMES ────────────────────────────────────────────────
const THEMES = [
  { id: 'ai',          label: 'Tekoäly' },
  { id: 'ai-literacy', label: 'Tekoälylukutaito' },
  { id: 'data',        label: 'Data-analytiikka' },
  { id: 'robotics',    label: 'Robotiikka' },
  { id: 'electronics', label: 'Elektroniikka' },
  { id: 'digital',     label: 'Digikyvykkyys' },
  { id: 'programming', label: 'Ohjelmointi & ohjelmistokehitys' },
  { id: 'vibecoding',  label: 'Vibe Coding' },
  { id: 'leadership',  label: 'Johtaminen' },
  { id: 'digipedagogy',label: 'Digipedagogiikka' },
  { id: 'education',   label: 'Kasvatustiede' },
  { id: 'green',       label: 'Vihreä siirtymä' },
  { id: 'sustain',     label: 'Kestävä kehitys' },
  { id: 'wellbeing',   label: 'Hyvinvointi' },
];

// ── MOCK COURSE DATA ──────────────────────────────────────
const COURSES = [
  // ── TEKOÄLY ──
  {
    id: 1,
    title: 'Tekoäly johtamisessa – strategiat ja käytänteet',
    provider: 'Aalto University Executive Education',
    country: 'fi',
    themes: ['ai', 'leadership'],
    keywords: ['tekoäly', 'johtaminen', 'ai', 'strategia'],
    description: 'Koulutus tarjoaa johtajille ja päättäjille käytännön ymmärryksen tekoälyn mahdollisuuksista organisaation johtamisessa. Käsittelemme tekoälystrategian rakentamista, eettisiä kysymyksiä sekä muutosjohtamista.',
    target: 'Johtajat, päälliköt ja organisaatiokehittäjät',
    date: '14.–15.4.2026',
    duration: '1-2',
    format: 'hybrid',
    price: 'paid',
    priceInfo: '1 290 € + alv',
    url: 'https://www.aaltoee.fi',
  },
  {
    id: 2,
    title: 'Tekoälyn perusteet – avoin verkkokurssi',
    provider: 'Helsingin yliopisto – Avoin yliopisto',
    country: 'fi',
    themes: ['ai', 'ai-literacy', 'digital'],
    keywords: ['tekoäly', 'ai', 'perusteet', 'ohjelmointi', 'koneoppiminen'],
    description: 'Johdantokurssi tekoälyyn kaikille kiinnostuneille. Kurssi kattaa koneoppimisen perusteet, neuroverkot ja käytännön sovellukset. Ei vaadi ohjelmointitaustaa.',
    target: 'Kaikki kiinnostuneet, ei esitietoja',
    date: 'Jatkuva – voi aloittaa koska tahansa',
    duration: 'gt7',
    format: 'online',
    price: 'free',
    priceInfo: 'Maksuton',
    url: 'https://www.helsinki.fi/avoin',
  },
  {
    id: 3,
    title: 'AI in Education – Summer School',
    provider: 'University of Tartu – Summer School',
    country: 'ee',
    themes: ['ai', 'digipedagogy', 'education'],
    keywords: ['tekoäly', 'ai', 'pedagogy', 'education', 'summer school', 'estonia'],
    description: 'An intensive one-week summer school exploring artificial intelligence applications in educational settings. Participants will work on hands-on projects combining AI tools with pedagogical frameworks.',
    target: 'Educators, researchers and EdTech professionals',
    date: '22.–26.6.2026',
    duration: '3-7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '650 € (sisältää materiaalit)',
    url: 'https://www.ut.ee/en/summer-school',
  },
  {
    id: 4,
    title: 'Tekoälylukutaito opettajille',
    provider: 'Jyväskylän yliopisto – Avoin yliopisto',
    country: 'fi',
    themes: ['ai-literacy', 'digipedagogy', 'education'],
    keywords: ['tekoälylukutaito', 'opettajat', 'ai literacy', 'pedagogiikka', 'digipedagogiikka'],
    description: 'Koulutus kehittää opettajien valmiuksia ymmärtää tekoälyn toimintaperiaatteita, soveltaa tekoälytyökaluja opetuksessa ja ohjata opiskelijoita kriittiseen tekoälylukutaitoon.',
    target: 'Perus- ja toisen asteen opettajat, kouluttajat',
    date: '28.4.–30.4.2026',
    duration: '1-2',
    format: 'online',
    price: 'free',
    priceInfo: 'Maksuton – OKM-hanke',
    url: 'https://www.jyu.fi/avoin',
  },
  {
    id: 5,
    title: 'Generatiivinen tekoäly työssä – webinaari',
    provider: 'DigiArkki-hanke / Haaga-Helia amk',
    country: 'fi',
    themes: ['ai', 'ai-literacy', 'digital'],
    keywords: ['tekoäly', 'generatiivinen ai', 'chatgpt', 'työ', 'webinaari'],
    description: 'Puolen päivän webinaari, jossa perehdytään generatiivisen tekoälyn käytännön sovelluksiin työelämässä: tekstintuotanto, kuvien luonti, koodaus ja prosessien automatisointi.',
    target: 'Työssäkäyvät aikuiset, yrittäjät',
    date: '8.4.2026',
    duration: 'lt1',
    format: 'online',
    price: 'free',
    priceInfo: 'Maksuton – ilmoittautuminen vaaditaan',
    url: 'https://www.haaga-helia.fi',
  },

  // ── DATA ──
  {
    id: 6,
    title: 'Data-analytiikan perusteet Pythonilla',
    provider: 'Tampereen korkeakouluyhteisö – Avoin yliopisto',
    country: 'fi',
    themes: ['data', 'programming', 'ai'],
    keywords: ['data', 'analytiikka', 'python', 'tilastot', 'ohjelmointi'],
    description: 'Opiskelija oppii analysoimaan dataa Pythonilla: tiedon keräys, siivous, visualisointi ja yksinkertaiset ennustemallit. Käytännön harjoitukset todellisilla aineistoilla.',
    target: 'Opiskelijat ja alan vaihtajat, joilla ohjelmoinnin perustiedot',
    date: '1.9.–31.10.2026',
    duration: 'gt7',
    format: 'online',
    price: 'paid',
    priceInfo: '180 €',
    url: 'https://www.tuni.fi/avoinyliopisto',
  },
  {
    id: 7,
    title: 'Data Science and Machine Learning – Summer School',
    provider: 'Tallinn University of Technology (TalTech)',
    country: 'ee',
    themes: ['data', 'ai', 'programming'],
    keywords: ['data science', 'machine learning', 'estonia', 'taltech', 'summer school'],
    description: 'A two-week intensive programme covering statistical learning, supervised/unsupervised models, and real-world data pipelines. Taught in English by TalTech faculty and industry partners.',
    target: 'Bachelor/Master students and professionals with basic coding skills',
    date: '7.–18.7.2026',
    duration: 'gt7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '900 € (EEA students), 1 200 € (others)',
    url: 'https://www.taltech.ee/en/summer-school',
  },

  // ── OHJELMOINTI ──
  {
    id: 8,
    title: 'Full Stack -kehitys (MOOC)',
    provider: 'Helsingin yliopisto',
    country: 'fi',
    themes: ['programming', 'digital'],
    keywords: ['ohjelmointi', 'full stack', 'javascript', 'react', 'nodejs', 'web'],
    description: 'Laaja verkkokurssi modernista web-kehityksestä. Sisältää React-frontendin, Node.js-backendin, tietokannat ja testauksen. Sertifikaatti suorittamisesta.',
    target: 'Ohjelmoinnin perusteet hallitsevat opiskelijat ja ammattilaiset',
    date: 'Jatkuva – voi aloittaa koska tahansa',
    duration: 'gt7',
    format: 'online',
    price: 'free',
    priceInfo: 'Maksuton',
    url: 'https://fullstackopen.com',
  },
  {
    id: 9,
    title: 'Vibe Coding – luova ohjelmointi tekoälyllä',
    provider: 'Metropolia Ammattikorkeakoulu – Täydennyskoulutus',
    country: 'fi',
    themes: ['vibecoding', 'programming', 'ai'],
    keywords: ['vibe coding', 'tekoäly', 'luova', 'ohjelmointi', 'ai-avusteinen'],
    description: 'Kaksipäiväinen intensiivikoulutus, jossa harjoitellaan tekoälyavusteista ohjelmointia (Cursor, GitHub Copilot, Claude). Osallistujat rakentavat oman projektin AI-parin avulla.',
    target: 'Kehittäjät, muotoilijat ja luovat ammattilaiset',
    date: '3.–4.6.2026',
    duration: '1-2',
    format: 'inperson',
    price: 'paid',
    priceInfo: '490 € + alv',
    url: 'https://www.metropolia.fi/taydennys',
  },

  // ── JOHTAMINEN ──
  {
    id: 10,
    title: 'Tulevaisuuden johtajuus ja digiosaaminen',
    provider: 'Vaasan yliopisto – Avoin yliopisto',
    country: 'fi',
    themes: ['leadership', 'digital', 'ai'],
    keywords: ['johtaminen', 'digiosaaminen', 'tulevaisuus', 'muutosjohtaminen'],
    description: 'Kurssi tarkastelee johtajuuden muutosta digiaikana: datan hyödyntämistä päätöksenteossa, hybridityön johtamista ja organisaatiokulttuurin kehittämistä.',
    target: 'Esimiehet, johtoryhmien jäsenet, HR-ammattilaiset',
    date: '18.–19.3.2026',
    duration: '1-2',
    format: 'hybrid',
    price: 'paid',
    priceInfo: '695 €',
    url: 'https://www.uwasa.fi/avoin',
  },
  {
    id: 11,
    title: 'Kestävä johtaminen – vastuullisen liiketoiminnan kurssi',
    provider: 'Hanken School of Economics',
    country: 'fi',
    themes: ['leadership', 'sustain', 'green'],
    keywords: ['johtaminen', 'kestävä kehitys', 'vastuullisuus', 'ESG', 'liiketoiminta'],
    description: 'Kurssi antaa johtajille välineet kestävän kehityksen integroimiseen strategiaan ja päivittäiseen johtamiseen. ESG-raportointi, sidosryhmäviestintä ja muutosjohtaminen.',
    target: 'Johto ja yritysvastuusta vastaavat henkilöt',
    date: '24.–25.4.2026',
    duration: '1-2',
    format: 'inperson',
    price: 'paid',
    priceInfo: '1 490 € + alv',
    url: 'https://www.hanken.fi/executive',
  },

  // ── KESTÄVÄ KEHITYS & VIHREÄ SIIRTYMÄ ──
  {
    id: 12,
    title: 'Ilmastoviestintä ja vihreä siirtymä – kesäyliopistokurssi',
    provider: 'Etelä-Pohjanmaan kesäyliopisto',
    country: 'fi',
    themes: ['green', 'sustain'],
    keywords: ['vihreä siirtymä', 'ilmasto', 'kestävä kehitys', 'viestintä', 'ympäristö'],
    description: 'Kolmipäiväinen kurssi perehdyttää ilmastokommunikaatioon, vihreän siirtymän mahdollisuuksiin ja käytännön kestävyystekoihin arjessa ja työssä.',
    target: 'Kaikki kiinnostuneet, erityisesti viestinnän ja ympäristöalan ammattilaiset',
    date: '10.–12.6.2026',
    duration: '3-7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '220 €',
    url: 'https://www.epkesa.fi',
  },
  {
    id: 13,
    title: 'Sustainability and Green Transition – Tallinn University Summer Course',
    provider: 'Tallinn University',
    country: 'ee',
    themes: ['sustain', 'green'],
    keywords: ['sustainability', 'green transition', 'estonia', 'tallinn', 'summer school', 'kestävä kehitys'],
    description: 'One-week English-language course focusing on Baltic and Nordic perspectives on the green transition: renewable energy, circular economy and sustainable urban planning.',
    target: 'University students and young professionals',
    date: '15.–19.6.2026',
    duration: '3-7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '480 €',
    url: 'https://www.tlu.ee/en/summer-school',
  },

  // ── DIGIPEDAGOGIIKKA & KASVATUSTIEDE ──
  {
    id: 14,
    title: 'Digipedagogiikka käytännössä',
    provider: 'Turun yliopisto – Opettajankoulutuslaitos',
    country: 'fi',
    themes: ['digipedagogy', 'digital', 'education'],
    keywords: ['digipedagogiikka', 'opettaja', 'digitaaliset työkalut', 'oppiminen', 'pedagogiikka'],
    description: 'Koulutus auttaa opettajia kehittämään digitaalista pedagogiikkaansa: mobiilioppiminen, pelillisyys, flipped classroom ja digitaaliset arviointimenetelmät.',
    target: 'Opettajat kaikilla kouluasteilla',
    date: '20.–21.5.2026',
    duration: '1-2',
    format: 'hybrid',
    price: 'free',
    priceInfo: 'Maksuton – OPH-rahoitteinen',
    url: 'https://www.utu.fi/koulutus',
  },

  // ── HYVINVOINTI ──
  {
    id: 15,
    title: 'Työhyvinvointi ja palautuminen – intensiivikurssi',
    provider: 'Lapin kesäyliopisto',
    country: 'fi',
    themes: ['wellbeing'],
    keywords: ['hyvinvointi', 'palautuminen', 'stressi', 'työ', 'terveys'],
    description: 'Käytännönläheinen intensiivikurssi, joka tarjoaa tutkittua tietoa ja konkreettisia menetelmiä työhyvinvoinnin kehittämiseen: palautuminen, uni, mindfulness ja työn imu.',
    target: 'Kaikki työssäkäyvät',
    date: '5.–6.5.2026',
    duration: '1-2',
    format: 'inperson',
    price: 'paid',
    priceInfo: '350 €',
    url: 'https://www.lapinkesa.fi',
  },
  {
    id: 16,
    title: 'Mielen hyvinvointi – maksuton verkkokurssi',
    provider: 'Kansalaisopisto Helsinki',
    country: 'fi',
    themes: ['wellbeing'],
    keywords: ['hyvinvointi', 'mieli', 'stressi', 'mielenterveys', 'mindfulness'],
    description: 'Kahdeksan viikon verkkokurssi, joka käsittelee mielen hyvinvointia arjen näkökulmasta. Sisältää mindfulness-harjoituksia, tietoa stressistä ja yhteisöllistä oppimista.',
    target: 'Kaikille avoin, ei esitietoja',
    date: '13.4.–8.6.2026',
    duration: 'gt7',
    format: 'online',
    price: 'free',
    priceInfo: 'Maksuton',
    url: 'https://www.opistopalvelut.fi/helsinki',
  },

  // ── DIGIKYVYKKYYS ──
  {
    id: 17,
    title: 'Digitaaliset taidot työelämässä – e-arjessa pärjääminen',
    provider: 'Pohjois-Karjalan kansanopisto',
    country: 'fi',
    themes: ['digital', 'ai-literacy'],
    keywords: ['digitaaliset taidot', 'digikyvykkyys', 'työ', 'arki', 'tietokone'],
    description: 'Kolmen päivän lähikoulutus, joka parantaa osallistujien digitaalisia perustaitoja: pilvipalvelut, tietoturva, etäkokoukset ja digitaaliset lomakkeet.',
    target: 'Aikuiset, joilla vähän aiempaa digikokemus­ta; työtön tai uudelleenkouluttautuja',
    date: '2.–4.6.2026',
    duration: '3-7',
    format: 'inperson',
    price: 'free',
    priceInfo: 'Maksuton – ESR-hanke',
    url: 'https://www.pkkansanopisto.fi',
  },

  // ── ROBOTIIKKA & ELEKTRONIIKKA ──
  {
    id: 18,
    title: 'Teollisuusrobotiikka – täydennyskoulutus',
    provider: 'Savonia-ammattikorkeakoulu',
    country: 'fi',
    themes: ['robotics', 'electronics', 'programming'],
    keywords: ['robotiikka', 'teollisuus', 'automaatio', 'elektroniikka', 'ohjelmointi'],
    description: 'Kolmipäiväinen intensiivikoulutus teollisuusrobotiikan perusteista ja ohjelmoinnista. Harjoitukset Savonian robotiikkalaboratoriossa eri valmistajien robottilaitteistoilla.',
    target: 'Tekniikan ammattilaiset, tuotanto- ja kunnossapitohenkilöstö',
    date: '26.–28.5.2026',
    duration: '3-7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '980 € + alv',
    url: 'https://www.savonia.fi/taydennys',
  },
  {
    id: 19,
    title: 'Elektroniikan perusteet – kansalaisopistokurssi',
    provider: 'Tampereen seudun kansalaisopisto (TESUKO)',
    country: 'fi',
    themes: ['electronics'],
    keywords: ['elektroniikka', 'juotos', 'piirilevyt', 'arduino', 'perusteet'],
    description: 'Rento kymmenen kerran kurssi, jolla perehdytään elektroniikan perusteisiin ja rakennetaan omia pienprojekteja. Sisältää juotosharjoitukset ja Arduino-tutoriaalit.',
    target: 'Aikuiset harrastajat, ei esitietoja',
    date: 'Syksy 2026 – alkaa 1.9.',
    duration: 'gt7',
    format: 'inperson',
    price: 'paid',
    priceInfo: '95 € (+ materiaalit ~30 €)',
    url: 'https://www.tesuko.fi',
  },
];

// ── STATE ─────────────────────────────────────────────────
let activeTab = 'text';
let selectedThemes = [];
let displayedCount = 5;
let lastResults = [];

// ── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderThemes();
});

function renderThemes() {
  const grid = document.getElementById('theme-grid');
  grid.innerHTML = THEMES.map(t => `
    <button
      class="theme-chip"
      id="chip-${t.id}"
      onclick="toggleTheme('${t.id}')"
      aria-pressed="false"
    >${t.label}</button>
  `).join('');
}

// ── TAB SWITCHING ─────────────────────────────────────────
function switchTab(tab) {
  activeTab = tab;
  document.getElementById('tab-text').classList.toggle('active', tab === 'text');
  document.getElementById('tab-themes').classList.toggle('active', tab === 'themes');
  document.getElementById('panel-text').classList.toggle('hidden', tab !== 'text');
  document.getElementById('panel-themes').classList.toggle('hidden', tab !== 'themes');
}

// ── THEME TOGGLE ──────────────────────────────────────────
function toggleTheme(id) {
  if (selectedThemes.includes(id)) {
    selectedThemes = selectedThemes.filter(t => t !== id);
  } else {
    if (selectedThemes.length >= 3) return;
    selectedThemes.push(id);
  }
  updateChips();
}

function updateChips() {
  THEMES.forEach(t => {
    const chip = document.getElementById(`chip-${t.id}`);
    if (!chip) return;
    const sel = selectedThemes.includes(t.id);
    chip.classList.toggle('selected', sel);
    chip.setAttribute('aria-pressed', sel);
    const maxed = selectedThemes.length >= 3 && !sel;
    chip.classList.toggle('disabled', maxed);
    chip.disabled = maxed;
  });
}

// ── SCORING ───────────────────────────────────────────────
function scoreCourse(course, query, themes) {
  let score = 0;

  if (themes.length > 0) {
    const themeMatches = themes.filter(th => course.themes.includes(th)).length;
    score += themeMatches * 40;
  }

  if (query) {
    const q = query.toLowerCase();
    const titleMatch = course.title.toLowerCase().includes(q);
    const descMatch  = course.description.toLowerCase().includes(q);
    const kwMatch    = course.keywords.some(k => k.includes(q) || q.includes(k));
    const provMatch  = course.provider.toLowerCase().includes(q);
    if (titleMatch) score += 30;
    if (kwMatch)    score += 25;
    if (descMatch)  score += 15;
    if (provMatch)  score += 10;
  }

  return score;
}

function applyFilters(course) {
  const country  = document.getElementById('filter-country').value;
  const duration = document.getElementById('filter-duration').value;
  const format   = document.getElementById('filter-format').value;
  const price    = document.getElementById('filter-price').value;

  if (country  && course.country  !== country)  return false;
  if (duration && course.duration !== duration) return false;
  if (format   && course.format   !== format)   return false;
  if (price    && course.price    !== price)     return false;
  return true;
}

// ── SEARCH ────────────────────────────────────────────────
function doSearch() {
  const query  = activeTab === 'text' ? document.getElementById('text-query').value.trim() : '';
  const themes = activeTab === 'themes' ? [...selectedThemes] : [];

  if (!query && themes.length === 0) {
    alert('Kirjoita hakusana tai valitse vähintään yksi teema.');
    return;
  }

  displayedCount = 5;

  // Show loading
  showLoading();

  // Simulate async search (would be API call in real app)
  setTimeout(() => {
    const filtered = COURSES.filter(c => applyFilters(c));
    const scored = filtered.map(c => ({ ...c, _score: scoreCourse(c, query, themes) }));
    scored.sort((a, b) => b._score - a._score);
    // Keep only courses with at least some relevance if we have a specific query/themes
    lastResults = (query || themes.length > 0)
      ? scored.filter(c => c._score > 0)
      : scored;

    renderResults(query, themes);
  }, 600);
}

function renderResults(query, themes) {
  const section   = document.getElementById('results-section');
  const emptyEl   = document.getElementById('empty-state');
  const list      = document.getElementById('results-list');
  const countEl   = document.getElementById('results-count');
  const titleEl   = document.getElementById('results-title');
  const moreWrap  = document.getElementById('load-more-wrap');

  if (lastResults.length === 0) {
    section.style.display = 'none';
    emptyEl.style.display = 'block';
    titleEl.textContent = 'Hakutulokset';
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  emptyEl.style.display = 'none';
  section.style.display = 'block';

  // Title
  if (themes.length > 0) {
    const themeLabels = themes.map(id => THEMES.find(t => t.id === id)?.label).filter(Boolean).join(', ');
    titleEl.textContent = `Tulokset: ${themeLabels}`;
  } else {
    titleEl.textContent = `Tulokset: "${query}"`;
  }

  countEl.textContent = `${lastResults.length} koulutusta löydetty`;

  const slice = lastResults.slice(0, displayedCount);
  list.innerHTML = slice.map((c, i) => renderCard(c, i)).join('');

  moreWrap.style.display = lastResults.length > displayedCount ? 'block' : 'none';

  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function loadMore() {
  displayedCount += 5;
  const list = document.getElementById('results-list');
  const moreWrap = document.getElementById('load-more-wrap');
  const query  = activeTab === 'text' ? document.getElementById('text-query').value.trim() : '';
  const themes = activeTab === 'themes' ? [...selectedThemes] : [];

  list.innerHTML = lastResults.slice(0, displayedCount).map((c, i) => renderCard(c, i)).join('');
  moreWrap.style.display = lastResults.length > displayedCount ? 'block' : 'none';
}

// ── CARD RENDERING ────────────────────────────────────────
function renderCard(course, index) {
  const formatLabel = {
    online:   'Verkkokoulutus',
    inperson: 'Lähikoulutus',
    hybrid:   'Hybridikoulutus',
  }[course.format] || course.format;

  const formatBadgeClass = {
    online:   'badge-format-online',
    inperson: 'badge-format-inperson',
    hybrid:   'badge-format-hybrid',
  }[course.format] || '';

  const priceBadgeClass = course.price === 'free' ? 'badge-free' : 'badge-paid';
  const priceLabel      = course.price === 'free' ? 'Maksuton' : 'Maksullinen';

  const countryFlag = course.country === 'fi' ? '🇫🇮 Suomi' : '🇪🇪 Viro';

  const durationLabel = {
    'lt1': 'Alle 1 vrk',
    '1-2': '1–2 vrk',
    '3-7': '3–7 vrk',
    'gt7': 'Yli 7 vrk',
  }[course.duration] || course.duration;

  return `
    <article class="result-card" style="animation-delay: ${index * 0.07}s">
      <div class="card-top">
        <a href="${course.url}" target="_blank" rel="noopener" class="card-title-link">
          ${escHtml(course.title)}
        </a>
        <div class="card-badges">
          <span class="badge badge-country">${countryFlag}</span>
          <span class="badge ${formatBadgeClass}">${formatLabel}</span>
          <span class="badge ${priceBadgeClass}">${priceLabel}</span>
        </div>
      </div>
      <div class="card-provider">${escHtml(course.provider)}</div>
      <p class="card-description">${escHtml(course.description)}</p>
      <div class="card-meta">
        <div class="meta-item">
          <span class="meta-icon">📅</span>
          <span class="meta-label">Ajankohta:&nbsp;</span>${escHtml(course.date)}
        </div>
        <div class="meta-item">
          <span class="meta-icon">⏱️</span>
          <span class="meta-label">Kesto:&nbsp;</span>${durationLabel}
        </div>
        <div class="meta-item">
          <span class="meta-icon">💰</span>
          <span class="meta-label">Hinta:&nbsp;</span>${escHtml(course.priceInfo)}
        </div>
      </div>
      <p class="card-target"><strong>Kohderyhmä:</strong> ${escHtml(course.target)}</p>
    </article>
  `;
}

function showLoading() {
  const section = document.getElementById('results-section');
  const emptyEl = document.getElementById('empty-state');
  emptyEl.style.display = 'none';
  section.style.display = 'block';
  document.getElementById('results-list').innerHTML = `
    <div class="spinner-wrap">
      <div class="spinner"></div>
      <p class="spinner-text">Etsitään koulutuksia…</p>
    </div>
  `;
  document.getElementById('load-more-wrap').style.display = 'none';
  section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
