// 検索・絞り込みで使う文字の正規化（旧サイト search.js から移植）

/** 全角半角・大文字小文字・カタカナひらがなの違いを無視して比べるための形 */
export const norm = (s: unknown) =>
  String(s ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・、。]/g, '');

/** スマホで変換前のひらがなでも見つかるように、漢字の読みを用意する */
export const READINGS: Record<string, string> = {
    野球: "やきゅう",
    陸上競技: "りくじょうきょうぎ",
    陸上: "りくじょう",
    卓球: "たっきゅう",
    剣道: "けんどう",
    科学: "かがく",
    家庭: "かてい",
    美術: "びじゅつ",
    吹奏楽: "すいそうがく",
    部: "ぶ",
    生徒会執行部: "せいとかいしっこうぶ",
    生徒会: "せいとかい",
    生徒: "せいと",
    委員会: "いいんかい",
    生活: "せいかつ",
    保健: "ほけん",
    体育: "たいいく",
    環境: "かんきょう",
    図書: "としょ",
    視聴覚: "しちょうかく",
    選挙管理: "せんきょかんり",
    先生: "せんせい",
    図鑑: "ずかん",
    診断: "しんだん",
    日課表: "にっかひょう",
    日課: "にっか",
    校内: "こうない",
    学校: "がっこう",
    一日: "いちにち",
    本音: "ほんね",
    手帳: "てちょう",
    時間割: "じかんわり",
    持ち物: "もちもの",
    予鈴: "よれい",
    朝の会: "あさのかい",
    校時: "こうじ",
    昼の時間: "ひるのじかん",
    清掃: "せいそう",
    帰りの会: "かえりのかい",
    放課後: "ほうかご",
    完全下校: "かんぜんげこう",
    図書室: "としょしつ",
    保健室: "ほけんしつ",
    音楽: "おんがく",
    理科: "りか",
    技術: "ぎじゅつ",
    購買: "こうばい",
    校長室: "こうちょうしつ",
    教員室: "きょういんしつ",
    職員室: "しょくいんしつ",
    事務室: "じむしつ",
    体育館: "たいいくかん",
    武道: "ぶどう",
    更衣室: "こういしつ",
    放送室: "ほうそうしつ",
    会議室: "かいぎしつ",
    調理: "ちょうり",
    被服: "ひふく",
    昇降口: "しょうこうぐち",
    玄関: "げんかん",
    研究室: "けんきゅうしつ",
    国語: "こくご",
    数学: "すうがく",
    英語: "えいご",
    社会: "しゃかい",
    印刷室: "いんさつしつ",
    多目的: "たもくてき",
    西門: "にしもん",
    南門: "みなみもん",
    教室: "きょうしつ",
    優しさ: "やさしさ",
    厳しさ: "きびしさ",
    面白さ: "おもしろさ",
    熱血度: "ねっけつど",
    気になる: "きになる",
    部活: "ぶかつ",
    年: "ねん",
    組: "くみ",
  };

const READING_KEYS = Object.keys(READINGS).sort((a, b) => b.length - a.length);

export const reading = (s: unknown) => {
  let out = String(s ?? '');
  for (const k of READING_KEYS) out = out.split(k).join(READINGS[k]);
  return norm(out);
};

/** 文字列のうち、検索語に一致した部分の位置（表示用の文字単位）。見つからなければ null */
export function matchRange(text: string, q: string): [number, number] | null {
  const n = norm(q);
  if (!n) return null;
  const chars = [...text];
  const normed = chars.map((c) => norm(c));
  const at = normed.join('').indexOf(n);
  if (at < 0) return null;
  let pos = 0, start = -1, end = -1;
  chars.forEach((_, i) => {
    if (start < 0 && pos >= at) start = i;
    pos += normed[i].length;
    if (end < 0 && pos >= at + n.length) end = i + 1;
  });
  return start < 0 || end < 0 ? null : [start, end];
}
