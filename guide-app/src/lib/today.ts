import {CAMPUS_GUIDE} from '../data/campus.js';
import type {ScheduleRow} from '../data/campus';

export const JP_DAYS = ['日', '月', '火', '水', '木', '金', '土'];
export const DAY_KEYS = [null, 'mon', 'tue', 'wed', 'thu', 'fri', null] as const;

/** 日本時間の今（端末の時刻設定に左右されない） */
export function tokyoNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short',
      hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(date).map((p) => [p.type, p.value]),
  );
  return {
    month: +parts.month,
    day: +parts.day,
    weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday),
    minutes: +parts.hour * 60 + +parts.minute,
  };
}

export const toMin = (t: string | null | undefined) =>
  /^\d{1,2}:\d{2}$/.test(t || '') ? +t!.split(':')[0] * 60 + +t!.split(':')[1] : null;

export const fmtRange = (r: Pick<ScheduleRow, 'start' | 'end' | 'name'>) =>
  `${r.start}${r.end && r.end !== r.start ? '〜' + (r.name.startsWith('ER') ? `（${r.end}）` : r.end) : ''}`;

export interface TimedRow extends ScheduleRow { s: number | null; e: number | null }

/** 日課の行に開始・終了（分）を付ける。「ER終了後」のような行は直前の終了時刻から始まるとみなす */
export function timeline(dayKey: string): TimedRow[] {
  let prevEnd: number | null = null;
  return CAMPUS_GUIDE.schedule(dayKey).map((r) => {
    const s = toMin(r.start) ?? prevEnd;
    const e = toMin(r.end) ?? s;
    prevEnd = e;
    return {...r, s, e};
  });
}

export type TodayState =
  | {kind: 'holiday'; first: TimedRow}
  | {kind: 'before'; next: TimedRow}
  | {kind: 'now'; current: TimedRow; pct: number; rest: number; next?: TimedRow}
  | {kind: 'break'; next: TimedRow; wait: number}
  | {kind: 'done'};

export function todayState(now = tokyoNow()): {dayKey: string | null; dayKind?: string; state: TodayState} {
  const key = DAY_KEYS[now.weekday];
  if (!key) return {dayKey: null, state: {kind: 'holiday', first: timeline('mon')[0]}};
  const rows = timeline(key);
  const m = now.minutes;
  const current = rows.find((r) => r.s !== null && r.e !== null && r.e > r.s && m >= r.s && m < r.e);
  const next = rows.find((r) => r.s !== null && r.s > m);
  const dayKind = CAMPUS_GUIDE.days.find((d) => d[0] === key)?.[2];
  let state: TodayState;
  if (current) {
    state = {
      kind: 'now', current, next,
      pct: Math.round(((m - current.s!) / (current.e! - current.s!)) * 100),
      rest: current.e! - m,
    };
  } else if (next && m < (rows[0].s ?? 0)) state = {kind: 'before', next};
  else if (next) state = {kind: 'break', next, wait: next.s! - m};
  else state = {kind: 'done'};
  return {dayKey: key, dayKind, state};
}
