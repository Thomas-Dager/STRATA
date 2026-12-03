export type MasteryLevel = 0 | 1 | 2 | 3;

export type SilhouetteType =
  | "theropod"
  | "sauropod"
  | "ceratopsian"
  | "stegosaur"
  | "ankylosaur"
  | "ornithopod"
  | "raptor"
  | "spinosaur";

export type PaleontologistContextType =
  | "general"
  | "dinosaur"
  | "period"
  | "event"
  | "lesson";

export interface PaleontologistContext {
  contextType: PaleontologistContextType;
  contextSlug?: string | null;
  contextLabel?: string;
}

export interface PeriodDTO {
  id: string;
  slug: string;
  name: string;
  startMya: number;
  endMya: number;
  colorHex: string;
  summary: string;
  climateSummary: string;
  oxygenPercent: number;
  co2Ppm: number;
  geographySummary: string;
  order: number;
}

export interface GeologicalEventDTO {
  id: string;
  slug: string;
  title: string;
  mya: number;
  category: string;
  impactLevel: number;
  summary: string;
  scientificDetail: string;
  modernEvidence: string;
  periodId: string;
  periodSlug?: string;
  periodName?: string;
  periodColor?: string;
}

export interface DinosaurSummaryDTO {
  id: string;
  slug: string;
  name: string;
  meaning: string;
  pronunciation: string;
  periodId: string;
  periodSlug: string;
  periodName: string;
  periodColor: string;
  epochLabel: string;
  clade: string;
  diet: string;
  lengthMeters: number;
  heightMeters: number;
  weightKg: number;
  regionName: string;
  latitude: number;
  longitude: number;
  formation: string;
  discoveryYear: number;
  isRecentDiscovery: boolean;
  summary: string;
  paleobiology: string;
  modernScience: string;
  mythTitle: string;
  mythText: string;
  scienceRealityText: string;
  curiousFacts: string[];
  paleoartPath: string;
  silhouetteType: SilhouetteType;
  wikimediaQuery: string;
  masteryLevel: MasteryLevel;
  isFavorite: boolean;
  unlockedAt: string | null;
}

export interface LessonEditorialSection {
  id: string;
  type: "editorial" | "myth_vs_science" | "key_fact";
  title: string;
  body: string;
  sceneTag?: string;
  eraContext?: string;
  fossilEvidence?: string;
  highlight?: string;
  mythText?: string;
  scienceText?: string;
}

export type QuizQuestionType = "multiple_choice" | "myth_or_science" | "chronology";

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  prompt: string;
  options: string[];
  /** For multiple_choice & myth_or_science: option index. For chronology: array of indices or exact ordered strings */
  correctAnswer: number | string[];
  explanation: string;
}

export interface QuizSubmissionAnswer {
  questionId: string;
  selectedIndex?: number;
  orderedItems?: string[];
}

export interface QuestionFeedback {
  questionId: string;
  correct: boolean;
  explanation: string;
  expectedDisplay: string;
}

export interface LessonDTO {
  id: string;
  pathId: string;
  pathSlug: string;
  pathTitle: string;
  slug: string;
  title: string;
  order: number;
  xpReward: number;
  sections: LessonEditorialSection[];
  questions: QuizQuestion[];
  completed: boolean;
  bestScore: number;
  attempts: number;
  linkedDinosaurs: {
    id: string;
    slug: string;
    name: string;
    periodSlug: string;
    periodColor: string;
    targetMastery: number;
    currentMastery: MasteryLevel;
    silhouetteType: SilhouetteType;
  }[];
}

export interface LearningPathDTO {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  difficulty: string;
  estimatedMins: number;
  accentColor: string;
  order: number;
  lessons: {
    id: string;
    slug: string;
    title: string;
    order: number;
    xpReward: number;
    completed: boolean;
    bestScore: number;
    linkedSpecies: {
      slug: string;
      name: string;
      masteryLevel: MasteryLevel;
    }[];
  }[];
  completedCount: number;
  totalLessons: number;
}

export interface MuseumStats {
  totalSpecies: number;
  discoveredSpecies: number;
  discoveryPercent: number;
  reconstructedSpecies: number;
  masteryPercent: number;
  byPeriod: {
    slug: string;
    name: string;
    colorHex: string;
    total: number;
    discovered: number;
    reconstructed: number;
  }[];
  completedLessons: number;
  totalLessons: number;
}

export interface RankProgress {
  xp: number;
  rankTitle: string;
  nextRankTitle: string | null;
  currentThreshold: number;
  nextThreshold: number | null;
  progressPercent: number;
  xpToNext: number;
}

export interface DailyFactDTO {
  date: string;
  dinosaurSlug: string;
  dinosaurName: string;
  periodName: string;
  periodColor: string;
  fact: string;
}

export interface ProfilePayload {
  id: string;
  displayName: string;
  xp: number;
  rankTitle: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  rankProgress: RankProgress;
  stats: MuseumStats;
  dailyFact: DailyFactDTO;
  nextLesson: {
    pathSlug: string;
    pathTitle: string;
    lessonSlug: string;
    lessonTitle: string;
    xpReward: number;
  } | null;
}

export interface FossilMediaDTO {
  found: boolean;
  cached: boolean;
  imageUrl?: string;
  thumbUrl?: string;
  title?: string;
  author?: string;
  license?: string;
  sourceUrl?: string;
  reason?: string;
}

export interface ChatMessageDTO {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}
