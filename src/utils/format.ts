import type { Prompt } from '../data/types';

export function relativeDate(
  iso: string,
  locale: 'fi' | 'en' | 'sv',
  labels: { today: string; daysAgo: string; weeksAgo: string; monthsAgo: string },
): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const days = Math.floor((now - then) / (1000 * 60 * 60 * 24));
  if (days <= 0) return labels.today;
  if (days < 7) return `${days} ${labels.daysAgo}`;
  if (days < 30) return `${Math.floor(days / 7)} ${labels.weeksAgo}`;
  return `${Math.floor(days / 30)} ${labels.monthsAgo}`;
  void locale;
}

export function promptToMarkdown(prompt: Prompt): string {
  const tgs = prompt.targetGroups.join(', ');
  const rating =
    prompt.ratingCount === 0 ? 'Ei vielä arviointeja' : `${prompt.ratingAverage.toFixed(1)} / 5 (${prompt.ratingCount})`;
  return `# ${prompt.title}

**Kategoria:** ${prompt.category}
**Riskiluokka:** ${prompt.riskClass}
**Kohderyhmä:** ${tgs}
**Arviointi:** ${rating}
**Lisätty:** ${prompt.createdAt}

${prompt.description}

---

${prompt.content}
`;
}

export function downloadMarkdown(prompt: Prompt) {
  const blob = new Blob([promptToMarkdown(prompt)], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug(prompt.title)}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'prompti';
}
