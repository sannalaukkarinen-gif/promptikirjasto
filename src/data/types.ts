export type Language = 'fi' | 'en' | 'sv';

export type Category =
  | 'Kielituki'
  | 'Erityinen tuki'
  | 'Arviointi'
  | 'Opetuksen suunnittelu'
  | 'Opiskeluhuolto'
  | 'Digipedagogiikka'
  | 'Mediat'
  | 'Koodaus';

export const CATEGORIES: Category[] = [
  'Kielituki',
  'Erityinen tuki',
  'Arviointi',
  'Opetuksen suunnittelu',
  'Opiskeluhuolto',
  'Digipedagogiikka',
  'Mediat',
  'Koodaus',
];

export type RiskClass = 'low' | 'medium' | 'high';

export const RISK_CLASSES: RiskClass[] = ['low', 'medium', 'high'];

export type TargetGroup =
  | 'opiskelijat'
  | 'opettajat'
  | 'ohjaajat'
  | 'tyoelama'
  | 'esimiehet';

export const TARGET_GROUPS: TargetGroup[] = [
  'opiskelijat',
  'opettajat',
  'ohjaajat',
  'tyoelama',
  'esimiehet',
];

export type Rating = 1 | 2 | 3 | 4 | 5;

export type Prompt = {
  id: string;
  title: string;
  description: string;
  content: string;
  category: Category;
  riskClass: RiskClass;
  targetGroups: TargetGroup[];
  ratings: Rating[];
  ratingAverage: number;
  ratingCount: number;
  createdAt: string;
  language: Language;
  source: 'seed' | 'local';
  author?: string;
};

export type NewPromptInput = Omit<
  Prompt,
  'id' | 'ratings' | 'ratingAverage' | 'ratingCount' | 'createdAt' | 'source'
>;

export function computeAverage(ratings: Rating[]): number {
  if (ratings.length === 0) return 0;
  const sum = ratings.reduce((acc, r) => acc + r, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}
