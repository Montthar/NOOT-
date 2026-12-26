import { CURRICULUM_PART_1 } from './curriculumPart1';
import { CURRICULUM_PART_2 } from './curriculumPart2';
import { EXTRA_OFFLINE_WORDS } from './extraWords';
import type { Lecture, VocabWord } from '../types';

export const BUNDLED_LECTURES: Lecture[] = [...CURRICULUM_PART_1, ...CURRICULUM_PART_2];

export const MILESTONE_INTERVAL = 7;
export const TOTAL_TARGET_WORDS = 10000;
export const TOTAL_TARGET_LECTURES = 1000;

export function getAllLectures(customLectures: Lecture[] = []): Lecture[] {
  const merged = [...BUNDLED_LECTURES];
  const seen = new Set(merged.map((l) => l.id));
  for (const l of customLectures) {
    if (!seen.has(l.id)) {
      merged.push(l);
      seen.add(l.id);
    }
  }
  return merged.sort((a, b) => a.number - b.number);
}

export function getAllBundledWords(lectures: Lecture[] = BUNDLED_LECTURES): VocabWord[] {
  const list: VocabWord[] = [];
  const seenWords = new Set<string>();
  for (const lecture of lectures) {
    for (const word of lecture.words) {
      const key = word.word.trim().toLowerCase();
      if (seenWords.has(key)) continue;
      seenWords.add(key);
      list.push({
        ...word,
        level: word.level || lecture.level,
        lectureId: lecture.id,
      });
    }
  }
  for (const extra of EXTRA_OFFLINE_WORDS) {
    const key = extra.word.trim().toLowerCase();
    if (!seenWords.has(key)) {
      seenWords.add(key);
      list.push(extra);
    }
  }
  return list;
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastNDaysKeys(n: number): string[] {
  const keys: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    keys.push(`${y}-${m}-${day}`);
  }
  return keys;
}

export function getArabicDayShort(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][dt.getDay()] || '';
}

export interface MilestoneBlock {
  index: number;
  startLecture: number;
  endLecture: number;
  titleAr: string;
  lectures: Lecture[];
  completedCount: number;
  isUnlocked: boolean;
}

export function buildMilestoneBlocks(
  allLectures: Lecture[],
  completedLectureIds: string[]
): MilestoneBlock[] {
  const completedSet = new Set(completedLectureIds);
  const maxNumber = Math.max(MILESTONE_INTERVAL * 2, ...allLectures.map((l) => l.number));
  const totalBlocks = Math.ceil(maxNumber / MILESTONE_INTERVAL);
  const blocks: MilestoneBlock[] = [];

  for (let i = 0; i < totalBlocks; i++) {
    const startLecture = i * MILESTONE_INTERVAL + 1;
    const endLecture = (i + 1) * MILESTONE_INTERVAL;
    const blockLectures = allLectures.filter(
      (l) => l.number >= startLecture && l.number <= endLecture
    );
    const completedCount = blockLectures.filter((l) => completedSet.has(l.id)).length;
    blocks.push({
      index: i + 1,
      startLecture,
      endLecture,
      titleAr: `الاختبار الأسبوعي ${i + 1} (المحاضرات ${startLecture}–${endLecture})`,
      lectures: blockLectures,
      completedCount,
      isUnlocked: completedCount >= Math.min(MILESTONE_INTERVAL, blockLectures.length) && blockLectures.length > 0,
    });
  }
  return blocks;
}

export function sanitizeDocId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || `item-${Date.now()}`;
}
