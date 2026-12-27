import { BadgeDef, ModuleId, UserProgress } from '../types/eldarien';

export const STORAGE_KEY_PROGRESS = 'lire_nole_progress_v1';
export const STORAGE_KEY_THEME = 'lire_nole_theme_v1';
export const STORAGE_KEY_CUSTOM_CSV = 'lire_nole_custom_csv_v1';

export const ALL_BADGES: BadgeDef[] = [
  {
    id: 'scribe_genese',
    title: 'Gardien du Manuel',
    chapter: 'Module 1',
    description: 'Découvrir les 5 critères et les planches du Lirë-tengwa',
  },
  {
    id: 'oeil_stellaire',
    title: 'Œil Stellaire',
    chapter: 'Module 2',
    description: 'Déchiffrer 3 mots en Lirë-tengwa sans erreur',
  },
  {
    id: 'voix_du_chant',
    title: 'Voix du Chant',
    chapter: 'Module 3',
    description: 'Maîtriser au moins 10 mots du lexique officiel',
  },
  {
    id: 'maitre_tisse_mots',
    title: 'Tisseur de Phrases',
    chapter: 'Module 4',
    description: 'Réussir un exercice de grammaire ou conjugaison',
  },
  {
    id: 'forgeron_racines',
    title: 'Forgeron des Racines',
    chapter: 'Module 5',
    description: 'Décomposer 3 mots composés dans l’Atelier de Forge',
  },
  {
    id: 'calligraphe',
    title: 'Maître Calligraphe',
    chapter: 'Module 6',
    description: 'Exporter une calligraphie ou explorer le grand dictionnaire',
  },
];

export const INITIAL_PROGRESS: UserProgress = {
  xp: 0,
  streak: 0,
  bestStreak: 0,
  masteredWords: [],
  reviewQueue: [],
  badges: [],
  completedModules: [],
  quizAnswered: 0,
  quizCorrect: 0,
};

export function getLevelFromXp(xp: number): { level: number; currentXp: number; nextLevelXp: number; title: string } {
  const level = Math.floor(xp / 100) + 1;
  const currentXp = xp % 100;
  const titles = [
    'Apprenti Scribe',
    'Lecteur des Astres',
    'Barde d’Elen',
    'Érudit de Nólë',
    'Calligraphe Royal',
    'Maître du Lirë-Nólë',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return { level, currentXp, nextLevelXp: 100, title };
}

export function applyQuizResult(
  prev: UserProgress,
  isCorrect: boolean,
  wordKey?: string,
  xpGain = 15
): UserProgress {
  const nextStreak = isCorrect ? prev.streak + 1 : 0;
  const nextBestStreak = Math.max(prev.bestStreak, nextStreak);
  const nextXp = isCorrect ? prev.xp + xpGain + Math.min(nextStreak * 2, 10) : prev.xp + 2;

  const mastered = new Set(prev.masteredWords);
  const review = new Set(prev.reviewQueue);

  if (wordKey) {
    if (isCorrect) {
      mastered.add(wordKey);
      review.delete(wordKey);
    } else {
      review.add(wordKey);
    }
  }

  const badges = new Set(prev.badges);
  if (mastered.size >= 10) badges.add('voix_du_chant');

  return {
    ...prev,
    xp: nextXp,
    streak: nextStreak,
    bestStreak: nextBestStreak,
    masteredWords: Array.from(mastered),
    reviewQueue: Array.from(review),
    badges: Array.from(badges),
    quizAnswered: prev.quizAnswered + 1,
    quizCorrect: prev.quizCorrect + (isCorrect ? 1 : 0),
  };
}

export function unlockBadge(prev: UserProgress, badgeId: string, moduleId?: ModuleId): UserProgress {
  const badges = new Set(prev.badges);
  const added = !badges.has(badgeId);
  badges.add(badgeId);

  const completed = new Set(prev.completedModules);
  if (moduleId) completed.add(moduleId);

  return {
    ...prev,
    xp: added ? prev.xp + 25 : prev.xp,
    badges: Array.from(badges),
    completedModules: Array.from(completed),
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PROGRESS);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      masteredWords: Array.isArray(parsed.masteredWords) ? parsed.masteredWords : [],
      reviewQueue: Array.isArray(parsed.reviewQueue) ? parsed.reviewQueue : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(progress));
  } catch {
    // Ignore quota errors cleanly
  }
}
