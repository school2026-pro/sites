import {validDate} from './model';
import {bagItems, keepPacked, schoolDayInput, type SchoolDay} from './school-model';

export type ClassNotice = {
  date: string;
  sender: string;
  message: string;
  materials: string;
};

const prefix = '#notice=';

export function classNotice(value: unknown): ClassNotice {
  const item = value as Partial<ClassNotice> | null;
  if (!item || !validDate(item.date)) throw new Error('連絡の日付を確認してください。');
  const read = (v: unknown, limit: number) => {
    if (typeof v !== 'string' || v.length > limit) throw new Error('連絡の文字数を確認してください。');
    return v.trim();
  };
  const sender = read(item.sender, 28);
  const message = read(item.message, 180);
  const materials = read(item.materials, 120);
  if (!message && !materials) throw new Error('連絡内容か持ち物を入力してください。');
  return {date: item.date, sender, message, materials};
}

export function readClassNotice(hash: string) {
  if (!hash.startsWith(prefix)) return {notice: null, invalid: false};
  try {
    const payload = hash.slice(prefix.length);
    if (!/^[A-Za-z0-9_-]{1,2200}$/.test(payload)) throw new Error();
    const bytes = Uint8Array.from(atob(payload.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
    return {notice: classNotice(JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes))), invalid: false};
  } catch {
    return {notice: null, invalid: true};
  }
}

export function noticeLink(item: ClassNotice, address: string) {
  const url = new URL(address);
  url.search = '';
  const bytes = new TextEncoder().encode(JSON.stringify(classNotice(item)));
  url.hash = prefix + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  return url.href;
}

export function mergeNotice(day: SchoolDay, notice: ClassNotice) {
  if (day.date !== notice.date) throw new Error('連絡と手帳の日付が一致しません。');
  const existing = new Set(bagItems(day).map(item => item.text.normalize('NFKC')));
  const materials = notice.materials.split(/\r?\n|、/).map(s => s.trim()).filter(s => {
    const key = s.normalize('NFKC');
    if (!key || existing.has(key)) return false;
    existing.add(key);
    return true;
  });
  const memo = notice.message ? `【クラス連絡${notice.sender ? '・' + notice.sender : ''}】\n${notice.message}` : '';
  const note = memo && !(`\n\n${day.note.trim()}\n\n`).includes(`\n\n${memo}\n\n`) ? [day.note.trim(), memo].filter(Boolean).join('\n\n') : day.note;
  const next = keepPacked(day, {...day, note, essentials: [day.essentials.trim(), ...materials].filter(Boolean).join('\n')});
  schoolDayInput(next);
  return {next, changed: note !== day.note || materials.length > 0};
}
