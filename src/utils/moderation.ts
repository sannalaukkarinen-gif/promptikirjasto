import type { Category } from '../data/types';

const BLOCKED_TERMS = [
  'sosiaalinen pisteyttäminen',
  'social scoring',
  'biometrinen tunnistus',
  'biometric identification',
  'emotion recognition',
  'tunteiden tunnistus',
  'manipulointi',
  'manipulation',
];

const EDU_KEYWORDS = [
  'opisk', 'opetus', 'oppilait', 'oppija', 'oppimi', 'koulu', 'ohjaus',
  'opettaj', 'amk', 'ammatill', 'peda', 'digipeda', 'ryhm', 'tutor',
  'learner', 'teach', 'student', 'vocational', 'pedagog', 'school',
  'studerande', 'lärare', 'utbildning', 'handledn', 'skola',
];

export type ModerationResult =
  | { ok: true }
  | { ok: false; reason: string };

export function moderatePrompt(input: {
  title: string;
  description: string;
  content: string;
  category: Category | string;
}): ModerationResult {
  const haystack = `${input.title}\n${input.description}\n${input.content}`.toLowerCase();

  for (const term of BLOCKED_TERMS) {
    if (haystack.includes(term.toLowerCase())) {
      return {
        ok: false,
        reason: `Sisältö sisältää EU:n AI Actin tai hyvän etiikan vastaista termiä: "${term}".`,
      };
    }
  }

  if (input.content.trim().length < 30) {
    return { ok: false, reason: 'Promptin sisältö on liian lyhyt (min. 30 merkkiä).' };
  }

  const hasEduContext = EDU_KEYWORDS.some((kw) => haystack.includes(kw));
  if (!hasEduContext) {
    return {
      ok: false,
      reason: 'Prompti ei näytä liittyvän opetusalaan. Lisää kontekstia (esim. opiskelijat, opettajat, opetus, ohjaus).',
    };
  }

  return { ok: true };
}
