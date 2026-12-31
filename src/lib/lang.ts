import type { LearningLanguage } from '../types';

export interface LanguageMeta {
  code: LearningLanguage;
  order: number;
  shortCode: string;
  shortLabel: string;
  labelAr: string; // e.g. الإنجليزية
  adjAr: string; // e.g. إنجليزية
  targetShort: string; // e.g. إنجليزي
  bcp47: string;
  idPrefix: string;
  customLectureId: string;
  accentKeys: string[];
  typingPlaceholder: string;
  sentencePlaceholder: string;
  targetWordPlaceholder: string;
  nextLang?: LearningLanguage;
}

// Strict ordered learning path requested by learner: English -> French -> Spanish
export const LANGUAGE_ORDER: LearningLanguage[] = ['en', 'fr', 'es'];

export const LANGUAGE_META: Record<LearningLanguage, LanguageMeta> = {
  en: {
    code: 'en',
    order: 1,
    shortCode: 'EN',
    shortLabel: 'إنجليزي',
    labelAr: 'الإنجليزية',
    adjAr: 'إنجليزية',
    targetShort: 'إنجليزي',
    bcp47: 'en-US',
    idPrefix: '',
    customLectureId: 'custom',
    accentKeys: [],
    typingPlaceholder: 'Type the word...',
    sentencePlaceholder: 'Example: I practice English every day to improve my speaking.',
    targetWordPlaceholder: 'e.g. practice, improve, schedule',
    nextLang: 'fr',
  },
  fr: {
    code: 'fr',
    order: 2,
    shortCode: 'FR',
    shortLabel: 'فرنسي',
    labelAr: 'الفرنسية',
    adjAr: 'فرنسية',
    targetShort: 'فرنسي',
    bcp47: 'fr-FR',
    idPrefix: 'fr-',
    customLectureId: 'fr-custom',
    accentKeys: ['é', 'è', 'ê', 'ë', 'à', 'â', 'ç', 'œ', 'î', 'ï', 'ô', 'ù', 'û'],
    typingPlaceholder: 'Écris le mot...',
    sentencePlaceholder: 'Exemple : J’étudie le français chaque jour pour bien parler.',
    targetWordPlaceholder: 'ex. parler, maison, merci',
    nextLang: 'es',
  },
  es: {
    code: 'es',
    order: 3,
    shortCode: 'ES',
    shortLabel: 'إسباني',
    labelAr: 'الإسبانية',
    adjAr: 'إسبانية',
    targetShort: 'إسباني',
    bcp47: 'es-ES',
    idPrefix: 'es-',
    customLectureId: 'es-custom',
    accentKeys: ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'],
    typingPlaceholder: 'Escribe la palabra...',
    sentencePlaceholder: 'Ejemplo: Estudio español todos los días para hablar mejor.',
    targetWordPlaceholder: 'ej. hablar, casa, tiempo',
  },
};

export function normalizeLang(value: unknown): LearningLanguage {
  if (value === 'fr') return 'fr';
  if (value === 'es') return 'es';
  return 'en';
}

export function getLangMeta(lang: LearningLanguage): LanguageMeta {
  return LANGUAGE_META[lang] || LANGUAGE_META.en;
}

export function getEntryLang(entry: { id?: string; lectureId?: string; lang?: LearningLanguage }): LearningLanguage {
  if (entry.lang === 'fr' || entry.lang === 'es' || entry.lang === 'en') {
    return entry.lang;
  }
  const id = entry.id || '';
  const lec = entry.lectureId || '';
  if (id.startsWith('fr-') || lec.startsWith('fr-')) return 'fr';
  if (id.startsWith('es-') || lec.startsWith('es-')) return 'es';
  return 'en';
}

export function isEntryInLang(
  entry: { id?: string; lectureId?: string; lang?: LearningLanguage },
  lang: LearningLanguage
): boolean {
  return getEntryLang(entry) === lang;
}
