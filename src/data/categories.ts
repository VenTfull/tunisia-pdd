import { CategoryMeta } from '../types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'signs',
    titleAr: 'علامات الطريق والإشارات',
    titleRu: 'Дорожные знаки и разметка',
    descriptionRu: 'Опасность, запрет, предписание, указатели, расстояния установки',
    color: 'from-rose-500/20 to-orange-500/10 border-rose-500/30',
    badgeBg: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    iconName: 'signpost',
  },
  {
    id: 'priority',
    titleAr: 'الأولوية والمفترقات',
    titleRu: 'Приоритет и перекрёстки',
    descriptionRu: 'Помеха справа, кольцо, регулировщик, мигающий жёлтый, спецтранспорт',
    color: 'from-amber-500/20 to-yellow-500/10 border-amber-500/30',
    badgeBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconName: 'git-fork',
  },
  {
    id: 'speed_distance',
    titleAr: 'السرعة ومسافة الأمان',
    titleRu: 'Скорость и дистанция',
    descriptionRu: '50/90/110, дождь, стажёр 80, дистанция 2 сек, тормозной путь',
    color: 'from-sky-500/20 to-cyan-500/10 border-sky-500/30',
    badgeBg: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    iconName: 'gauge',
  },
  {
    id: 'overtaking_parking',
    titleAr: 'المجاوزة والوقوف والتوقف',
    titleRu: 'Обгон, стоянка и остановка',
    descriptionRu: 'Сплошная и прерывистая, обгон справа, различие الوقوف / التوقف',
    color: 'from-violet-500/20 to-purple-500/10 border-violet-500/30',
    badgeBg: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    iconName: 'move-horizontal',
  },
  {
    id: 'penalties_points',
    titleAr: 'المخالفات ورخصة النقاط',
    titleRu: 'Штрафы, баллы и алкоголь',
    descriptionRu: '25 баллов, 0.3 г/л, период стажёра, лишение прав и штрафы',
    color: 'from-red-500/20 to-pink-500/10 border-red-500/30',
    badgeBg: 'bg-red-500/15 text-red-300 border-red-500/30',
    iconName: 'shield-alert',
  },
  {
    id: 'lights_vehicle',
    titleAr: 'الإنارة والعربة',
    titleRu: 'Фары, авто и техосмотр',
    descriptionRu: 'Ближний 30 м, дальний 100 м, шины 1.6 мм, аварийный знак',
    color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30',
    badgeBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    iconName: 'lightbulb',
  },
  {
    id: 'first_aid_safety',
    titleAr: 'الإسعافات الأولية والسلامة',
    titleRu: 'Первая помощь и ЧП',
    descriptionRu: 'Правило PAS, телефоны 190/197/198/193, действия при ДТП',
    color: 'from-teal-500/20 to-emerald-500/10 border-teal-500/30',
    badgeBg: 'bg-teal-500/15 text-teal-300 border-teal-500/30',
    iconName: 'heart-pulse',
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryMeta['id'], CategoryMeta>;
