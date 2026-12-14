/** 先生を知る5つの見方。総合順位にはまとめない */
export const AXES = {
  kindness: ['優しさ', '困ったときに、どんなふうに支えてくれる？'],
  strictness: ['厳しさ', '大切にしていることに、先生の個性が出るかも。'],
  humor: ['面白さ', '思わず笑った授業には、どんな工夫がある？'],
  clarity: ['わかりやすさ', '「なるほど！」と思えた説明を見つけよう。'],
  passion: ['熱血度', '授業にかける熱い思いを、のぞいてみよう。'],
} as const;

export type Axis = keyof typeof AXES;
export const AXIS_KEYS = Object.keys(AXES) as Axis[];
export const isAxis = (k: string | undefined): k is Axis => !!k && Object.hasOwn(AXES, k);
