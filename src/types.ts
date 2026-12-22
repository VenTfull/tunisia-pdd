export type CategoryId =
  | 'circulation'
  | 'priority'
  | 'signs'
  | 'penalties_points'
  | 'overtaking'
  | 'driver_vehicle'
  | 'parking'
  | 'first_aid'
  | 'maintenance_eco'
  | 'hazmat';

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
  // Top-Down & Contextual Road Scenes (base)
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
  | 'scene_safety_distance'
  // New ATTT v2 visuals (12)
  | 'scene_tunnel_lights'
  | 'scene_tram_crossing'
  | 'scene_railway_barrier'
  | 'scene_dual_mixed_line'
  | 'scene_curb_yellow_lines'
  | 'sign_parking_alternating'
  | 'scene_load_overhang'
  | 'scene_visite_technique'
  | 'scene_constat_amiable'
  | 'scene_eco_driving'
  | 'scene_hazmat_adr'
  | 'sign_direction_colors'
  | 'scene_urban_road'
  | 'scene_urban_rain'
  | 'scene_rural_road'
  | 'scene_wet_braking'
  | 'scene_reaction_braking'
  | 'scene_lateral_clearance'
  | 'scene_driver_docs'
  | 'scene_city_limit_sign'
  | 'scene_temp_roadworks_sign';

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
  pack: number; // 1..20 (15 questions per pack = 300)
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
  examQuota: number; // official ATTT 30-question quota
  titleAr: string;
  titleRu: string;
  descriptionRu: string;
  color: string;
  badgeBg: string;
  iconName:
    | 'car'
    | 'git-fork'
    | 'signpost'
    | 'shield-alert'
    | 'move-horizontal'
    | 'id-card'
    | 'square-parking'
    | 'heart-pulse'
    | 'wrench'
    | 'flame';
}

export type GlossaryCategory =
  | 'signs_road'
  | 'maneuvers_priority'
  | 'speed_lights'
  | 'penalties_docs'
  | 'vehicle_hazmat';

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

/**
 * Compact SRS tuple: [box (0..5), dueStudyDay, streak, lastSeenSeq]
 */
export type SrsTuple = [number, number, number, number];

export interface CompletedPlanDay {
  score: number;
  total: number;
  completedAt: string;
}

export interface UserProgress {
  answeredIds: Record<string, boolean>;
  mistakeIds: string[];
  bookmarkIds: string[];
  categoryStats: Partial<Record<CategoryId, CategoryProgress>>;
  examHistory: ExamAttempt[];
  learnedGlossaryIds: string[];
  streakDays: number;
  lastStudyDate: string;
  todayCount: number;
  dailyGoal: number;
  translationMode: TranslationMode;
  // v2 SRS & 60-day plan
  srs: Record<string, SrsTuple>;
  seenCounter: number;
  currentPlanDay: number; // 1..60
  completedPlanDays: Record<number, CompletedPlanDay>;
}

export type PlanDayKind =
  | 'learn_pack'
  | 'consolidate_pack'
  | 'learn_and_check'
  | 'spiral_mix'
  | 'srs_review'
  | 'arabic_reflex'
  | 'plan_exam'
  | 'weak_drill'
  | 'final_exam';

export interface PlanDaySpec {
  day: number; // 1..60
  phase: 1 | 2 | 3 | 4;
  kind: PlanDayKind;
  titleRu: string;
  subtitleRu: string;
  durationMin: string;
  pack?: number;
  reviewPacks?: number[];
  packsUpTo?: number;
  count: number;
  passRatio?: number;
  passScore?: number;
  hideRuUntilAnswer: boolean;
  retryMistakesLoop: boolean;
}

export type QuizMode =
  | { type: 'practice'; categoryId?: CategoryId; citedOnly?: boolean }
  | { type: 'mistakes' }
  | { type: 'bookmarks' }
  | { type: 'srs_due' }
  | { type: 'exam'; timed: boolean }
  | { type: 'plan_day'; dayNumber: number };

export type AppScreen =
  | { name: 'home' }
  | { name: 'plan' }
  | { name: 'quiz'; mode: QuizMode }
  | { name: 'glossary' }
  | { name: 'cheatsheets' }
  | { name: 'stats' };
