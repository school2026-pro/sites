import {doc, getDocFromServer, runTransaction, setDoc} from 'firebase/firestore';
import {db} from './store';
import {validDate} from './model';
import {decodeTimetable, encodeTimetable} from './timetable-share';
import type {SchoolDay} from './school-model';

const tokenPattern = /^[a-f0-9]{32}$/;
const prefix = '#public-timetable=';
export type PublicShare = {token: string; enabled: boolean};

export function readPublicToken(hash: string) {
  const token = hash.startsWith(prefix) ? hash.slice(prefix.length) : '';
  return tokenPattern.test(token) ? token : null;
}

export function publicTimetableLink(address: string, token: string) {
  const url = new URL(address);
  url.search = '';
  url.hash = prefix + token;
  return url.href;
}

const ownerRef = (uid: string) => doc(db, 'timetableLinkOwners', uid);
const accessRef = (token: string) => doc(db, 'timetableLinkAccess', token);
function dayRef(token: string, date: string) {
  if (!tokenPattern.test(token) || !validDate(date)) throw new Error('共有リンクと日付を確認してください。');
  return doc(db, 'timetableLinkAccess', token, 'days', date);
}

export async function readPublicShare(uid: string): Promise<PublicShare | null> {
  const found = await getDocFromServer(ownerRef(uid));
  if (!found.exists()) return null;
  const token = found.data().token as string;
  if (!tokenPattern.test(token)) throw new Error('共有リンクの設定を確認してください。');
  const control = await getDocFromServer(accessRef(token));
  return {token, enabled: control.data()?.enabled === true};
}

export async function setPublicShare(uid: string, enabled: boolean): Promise<PublicShare> {
  const randomToken = crypto.randomUUID().replaceAll('-', '');
  return runTransaction(db, async tx => {
    const index = ownerRef(uid);
    const existing = await tx.get(index);
    const token = existing.exists() ? existing.data().token as string : randomToken;
    if (!tokenPattern.test(token)) throw new Error('共有リンクの設定を確認してください。');
    if (!existing.exists()) {
      if (!enabled) throw new Error('共有リンクがありません。');
      tx.set(index, {token});
      tx.set(accessRef(token), {owner: uid, enabled: true});
    } else {
      tx.update(accessRef(token), {enabled});
    }
    return {token, enabled};
  });
}

export async function publishPublicTimetable(token: string, day: SchoolDay) {
  await setDoc(dayRef(token, day.date), {payload: encodeTimetable(day)});
}

export async function readPublicTimetable(token: string, date: string) {
  const found = await getDocFromServer(dayRef(token, date));
  if (!found.exists()) return null;
  const data = found.data().payload;
  const timetable = typeof data === 'string' ? decodeTimetable(data) : null;
  if (!timetable || timetable.date !== date) throw new Error('共有時間割を読み込めませんでした。');
  return timetable;
}
