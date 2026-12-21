import type { Language } from '../types';

interface ExercisePair {
  en: string;
  zh: string;
  aliases: string[];
}

const EXERCISE_DICTIONARY: ExercisePair[] = [
  { en: 'Bench', zh: '卧推', aliases: ['bench', 'bench press', 'bb bench', 'barbell bench', '卧推', '杠铃卧推', '平板卧推'] },
  { en: 'Incline Bench', zh: '上斜卧推', aliases: ['incline bench', 'incline bench press', '上斜卧推', '上斜杠铃卧推'] },
  { en: 'Incline DB Press', zh: '上斜哑铃卧推', aliases: ['incline db press', 'incline dumbbell press', '上斜哑铃卧推', '哑铃上斜卧推'] },
  { en: 'DB Press', zh: '哑铃卧推', aliases: ['db press', 'db bench', 'dumbbell bench', 'dumbbell press', '哑铃卧推'] },
  { en: 'Squat', zh: '深蹲', aliases: ['squat', 'back squat', 'bb squat', 'barbell squat', '深蹲', '杠铃深蹲'] },
  { en: 'Front Squat', zh: '前蹲', aliases: ['front squat', '前蹲', '颈前深蹲'] },
  { en: 'Deadlift', zh: '硬拉', aliases: ['deadlift', 'dl', 'conventional deadlift', '硬拉', '传统硬拉'] },
  { en: 'Sumo Deadlift', zh: '相扑硬拉', aliases: ['sumo deadlift', 'sumo dl', '相扑硬拉'] },
  { en: 'RDL', zh: '罗马尼亚硬拉', aliases: ['rdl', 'romanian deadlift', '罗马尼亚硬拉'] },
  { en: 'Pullup', zh: '引体向上', aliases: ['pullup', 'pull up', 'pull-up', '引体向上', '引体'] },
  { en: 'Chinup', zh: '反手引体', aliases: ['chinup', 'chin up', 'chin-up', '反手引体', '反手引体向上'] },
  { en: 'Dip', zh: '双杠臂屈伸', aliases: ['dip', 'dips', '双杠', '双杠臂屈伸'] },
  { en: 'OHP', zh: '站姿推举', aliases: ['ohp', 'overhead press', 'shoulder press', 'military press', '推举', '肩推', '站姿推举', '过头推举'] },
  { en: 'Row', zh: '划船', aliases: ['row', 'barbell row', 'bent over row', 'bb row', '划船', '杠铃划船', '俯身划船'] },
  { en: 'DB Row', zh: '哑铃划船', aliases: ['db row', 'dumbbell row', '哑铃划船', '单臂哑铃划船'] },
  { en: 'Lat Pulldown', zh: '高位下拉', aliases: ['lat pulldown', 'pulldown', '高位下拉', '下拉'] },
  { en: 'Cable Row', zh: '坐姿划船', aliases: ['cable row', 'seated row', '坐姿划船', '绳索划船'] },
  { en: 'Leg Press', zh: '腿举', aliases: ['leg press', '腿举', '倒蹬'] },
  { en: 'Hip Thrust', zh: '臀推', aliases: ['hip thrust', '臀推', '杠铃臀推'] },
  { en: 'Lunge', zh: '箭步蹲', aliases: ['lunge', 'lunges', '箭步蹲', '弓步蹲'] },
  { en: 'Curl', zh: '弯举', aliases: ['curl', 'barbell curl', 'bicep curl', '弯举', '杠铃弯举', '二头弯举'] },
  { en: 'Tricep Pushdown', zh: '三头下压', aliases: ['tricep pushdown', 'pushdown', '绳索下压', '三头下压'] },
  { en: 'Lateral Raise', zh: '侧平举', aliases: ['lateral raise', 'side raise', '侧平举', '哑铃侧平举'] },
  { en: 'Pushup', zh: '俯卧撑', aliases: ['pushup', 'push up', 'push-up', '俯卧撑'] },
];

const ALIAS_MAP = new Map<string, ExercisePair>();
for (const pair of EXERCISE_DICTIONARY) {
  for (const alias of pair.aliases) {
    ALIAS_MAP.set(alias.toLowerCase(), pair);
  }
}

export function getCanonicalExerciseKey(rawName: string): string {
  const normalized = rawName.trim().toLowerCase().replace(/\s+/g, ' ');
  const pair = ALIAS_MAP.get(normalized);
  return pair ? pair.en.toLowerCase() : normalized;
}

export function localizeExerciseName(name: string, lang: Language): string {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, ' ');
  const pair = ALIAS_MAP.get(normalized);
  return pair ? pair[lang] : name;
}
