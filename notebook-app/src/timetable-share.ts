import {validDate} from './model';
import {blankLesson, keepPacked, schoolDayInput, type SchoolDay} from './school-model';

const prefix = '【時間割共有 v1】';
export type Timetable = Pick<SchoolDay, 'date' | 'lessons' | 'essentials' | 'note'>;
export type TimetableRoute = {room: string; sender: string};

export function timetableRoute(hash: string): TimetableRoute | null {
  if (!hash.startsWith('#timetable=')) return null;
  const [room, sender, extra] = hash.slice(11).split(':');
  const members = room.split('~');
  if (extra !== undefined || members.length !== 2 || !members.every(x => /^[\w-]{1,128}$/.test(x)) ||
      members[0] === members[1] || !members.includes(sender)) return null;
  return {room, sender};
}

export function timetableLink(address: string, route: TimetableRoute) {
  const url = new URL(address);
  url.search = '';
  url.hash = `timetable=${route.room}:${route.sender}`;
  return url.href;
}

export function encodeTimetable(day: SchoolDay) {
  const {date, lessons, essentials, note} = schoolDayInput(day);
  const six = Array.from({length: 6}, (_, i) => lessons[i] ?? blankLesson());
  if (!six.some(l => l.subject || l.materials || l.room) && !essentials && !note) {
    throw new Error('共有する時間割やメモを入力してください。');
  }
  const message = prefix + JSON.stringify([date, six.map(l => [l.subject, l.materials, l.room]), essentials, note]);
  if (message.length > 2000) throw new Error('共有できる文字数を超えています。持ち物やメモを短くしてください。');
  return message;
}

export function decodeTimetable(text: string): Timetable | null {
  if (!text.startsWith(prefix) || text.length > 2000) return null;
  try {
    const [date, rows, essentials, note] = JSON.parse(text.slice(prefix.length));
    if (!validDate(date) || !Array.isArray(rows) || rows.length !== 6 ||
        !rows.every(r => Array.isArray(r) && r.length === 3)) return null;
    const lessons = rows.map(([subject, materials, room]) => ({subject, materials, room}));
    const checked = schoolDayInput({date, lessons, essentials, note, packed: []});
    return {date: checked.date, lessons: checked.lessons, essentials: checked.essentials, note: checked.note};
  } catch {
    return null;
  }
}

export function timetableSummary(text: string) {
  const item = decodeTimetable(text);
  return item ? `${item.date} の時間割` : text;
}

export function mergeTimetable(draft: SchoolDay, received: Timetable) {
  if (draft.date !== received.date) throw new Error('時間割の日付を確認してください。');
  const conflicts: string[] = [];
  const combine = (existing: string, incoming: string, label: string) => {
    if (incoming && existing && existing !== incoming) conflicts.push(label);
    return incoming || existing;
  };
  const lessons = received.lessons.map((incoming, i) => {
    const old = draft.lessons[i] ?? blankLesson();
    return {
      subject: combine(old.subject, incoming.subject, `${i + 1}限の教科`),
      materials: combine(old.materials, incoming.materials, `${i + 1}限の持ち物`),
      room: combine(old.room, incoming.room, `${i + 1}限の教室・メモ`),
    };
  }).concat(draft.lessons.slice(6));
  const next = keepPacked(draft, {
    ...draft, lessons,
    essentials: combine(draft.essentials, received.essentials, '共通の持ち物'),
    note: combine(draft.note, received.note, '連絡メモ'),
  });
  schoolDayInput(next);
  return {next, conflicts};
}
