export type CategoryId =
  | 'signs'
  | 'priority'
  | 'speed_distance'
  | 'overtaking_parking'
  | 'penalties_points'
  | 'lights_vehicle'
  | 'first_aid_safety';

export type VisualKind =
  // Road Signs — Priority & Danger
  | 'sign_stop'
  | 'sign_yield'
  | 'sign_priority_road'
  | 'sign_priority_end'
  | 'sign_danger_intersection_x'
  | 'sign_danger_roundabout'
  | 'sign_danger_curve_right'
  | 'sign_danger_slippery'
  | 'sign_danger_two_way'
  | 'sign_danger_pedestrian'
  | 'sign_danger_narrow'
  | 'sign_danger_children'
  // Road Signs — Prohibition
  | 'sign_prohibit_entry'
  | 'sign_prohibit_overtaking'
  | 'sign_prohibit_speed'
  | 'sign_prohibit_parking'
  | 'sign_prohibit_stopping'
  | 'sign_prohibit_left'
  | 'sign_prohibit_horn'
  | 'sign_end_prohibitions'
  // Road Signs — Mandatory & Info
  | 'sign_mandatory_right'
  | 'sign_mandatory_straight'
  | 'sign_mandatory_min_speed_30'
  | 'sign_info_autoroute'
  | 'sign_info_one_way'
  | 'sign_info_crosswalk'
  // Top-Down & Contextual Road Scenes
  | 'scene_unmarked_crossroad'
  | 'scene_left_turn_opposite'
  | 'scene_roundabout_yield'
  | 'scene_overtaking_solid_line'
  | 'scene_overtaking_dashed_right'
  | 'scene_flashing_yellow_stop'
  | 'scene_emergency_samu'
  | 'scene_autoroute_rain'
  | 'scene_probation_80'
  | 'scene_lights_dashboard'
  | 'scene_breakdown_triangle'
  | 'scene_police_officer'
  | 'scene_alcohol_ban'
  | 'scene_points_license'
  | 'scene_tire_tread'
  | 'scene_first_aid_pas'
  | 'scene_safety_distance';

export interface VisualSpec {
  kind: VisualKind;
  value?: number;
  label?: string;
}

export interface QuestionOption {
  ar: string;
  ru: string;
}

export interface KeyTermRef {
  ar: string;
  ru: string;
  translit?: string;
}

export interface Question {
  id: string;
  category: CategoryId;
  visual: VisualSpec;
  questionAr: string;
  questionRu: string;
  options: QuestionOption[];
  correctIndex: number;
  explanationRu: string;
  keyTerms: KeyTermRef[];
}

export interface CategoryMeta {
  id: CategoryId;
  titleAr: string;
  titleRu: string;
  descriptionRu: string;
  color: string;
  badgeBg: string;
  iconName:
    | 'signpost'
    | 'git-fork'
    | 'gauge'
    | 'move-horizontal'
    | 'shield-alert'
    | 'lightbulb'
    | 'heart-pulse';
}

export type GlossaryCategory =
  | 'signs_road'
  | 'maneuvers_priority'
  | 'speed_lights'
  | 'penalties_docs';

export interface GlossaryTerm {
  id: string;
  ar: string;
  translitRu: string;
  ru: string;
  category: GlossaryCategory;
  noteRu?: string;
}

export interface CheatSheetRow {
  labelAr: string;
  labelRu: string;
  value: string;
  accent?: 'emerald' | 'amber' | 'rose' | 'sky';
}

export interface CheatSheetSection {
  id: string;
  titleRu: string;
  titleAr: string;
  subtitleRu?: string;
  rows: CheatSheetRow[];
  tipRu?: string;
}

export interface ExamAttempt {
  id: string;
  date: string;
  score: number;
  total: number;
  passed: boolean;
  durationSec: number;
  categoryBreakdown: Partial<Record<CategoryId, { right: number; total: number }>>;
}

export interface CategoryProgress {
  answered: number;
  correct: number;
}

export type TranslationMode = 'toggle' | 'always';

export interface UserProgress {
  answeredIds: Record<string, boolean>; // questionId -> last answer was correct
  mistakeIds: string[];
  bookmarkIds: string[];
  categoryStats: Partial<Record<CategoryId, CategoryProgress>>;
  examHistory: ExamAttempt[];
  learnedGlossaryIds: string[];
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  todayCount: number;
  dailyGoal: number;
  translationMode: TranslationMode;
}

export type QuizMode =
  | { type: 'practice'; categoryId?: CategoryId }
  | { type: 'mistakes' }
  | { type: 'bookmarks' }
  | { type: 'exam'; timed: boolean };

export type AppScreen =
  | { name: 'home' }
  | { name: 'quiz'; mode: QuizMode }
  | { name: 'glossary' }
  | { name: 'cheatsheets' }
  | { name: 'stats' };
