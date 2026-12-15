import {PublicTimetableSettings} from './PublicTimetable';
import {useEffect, useRef, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {TextInput} from '@astryxdesign/core/TextInput';
import {createChatClient, type Room, type Message} from './chat-store';
import {decodeTimetable, encodeTimetable, timetableLink, timetableRoute, type Timetable} from './timetable-share';
import type {SchoolDay} from './school-model';

type Props = {
  uid?: string;
  draft: SchoolDay;
  disabled: boolean;
  onDate: (date: string) => void;
  onImport: (day: Timetable) => void;
};

export default function TimetableShare({uid, draft, disabled, onDate, onImport}: Props) {
  const route = timetableRoute(window.location.hash);
  const [open, setOpen] = useState(Boolean(route));
  const [mode, setMode] = useState<'friends' | 'link'>('friends');
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [chosen, setChosen] = useState(route?.room ?? '');
  const [names, setNames] = useState<Record<string, string>>({});
  const [head, setHead] = useState<Message[] | null>(null);
  const [older, setOlder] = useState<Message[]>([]);
  const [end, setEnd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [copyValue, setCopyValue] = useState('');
  const client = useRef<ReturnType<typeof createChatClient> | null>(null);
  const pending = useRef<{room: string; text: string; id: string} | null>(null);
  const room = rooms?.find(r => r.id === chosen && r.status === 'accepted');
  const viewing = Boolean(route && chosen === route.room);
  const sender = viewing ? route?.sender : uid;

  useEffect(() => {
    if (!open || !uid) return;
    const c = createChatClient(uid);
    client.current = c;
    c.subscribeRooms(all => {
      const accepted = all.filter(r => r.status === 'accepted');
      setRooms(accepted);
      for (const r of accepted) {
        const other = r.members.find(x => x !== uid);
        if (other) void c.getProfile(other).then(p => {
          if (client.current === c && p) setNames(previous => ({...previous, [other]: p.name}));
        }).catch(() => {});
      }
    }, e => setStatus(e.message));
    return () => {client.current = null; c.dispose();};
  }, [open, uid]);

  useEffect(() => {
    if (!room || !client.current || !viewing) return;
    return client.current.subscribeMessages(room.id, setHead, e => setStatus(e.message));
  }, [room?.id, viewing, open]);

  const messages = [...(head ?? []), ...older];
  const dates = new Map<string, Timetable>();
  for (const message of messages) {
    if (message.senderId !== sender) continue;
    const item = decodeTimetable(message.text);
    if (item && !dates.has(item.date)) dates.set(item.date, item);
  }
  const received = dates.get(draft.date);
  const link = room && sender ? timetableLink(window.location.href, {room: room.id, sender}) : '';

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus('同じリンクで今後の更新も見られます。リンクをコピーしました。');
    } catch {
      setCopyValue(link);
      setStatus('下の欄からリンクをコピーしてください。');
    }
  }

  async function release() {
    const c = client.current;
    if (!room || !c || busy || disabled) return;
    setBusy(true);
    try {
      const payload = encodeTimetable(draft);
      const previous = pending.current;
      const id = previous?.room === room.id && previous.text === payload ? previous.id : c.newMessageId(room.id);
      pending.current = {room: room.id, text: payload, id};
      await c.sendMessage(room.id, payload, id);
      pending.current = null;
      setStatus(`${draft.date} の時間割を共有しました。相手は同じリンクで更新を確認できます。`);
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function loadOlder() {
    const c = client.current;
    const cursor = messages.at(-1);
    if (!room || !c || !cursor || busy) return;
    setBusy(true);
    try {
      const next = await c.olderMessages(room.id, cursor);
      setOlder(list => [...list, ...next]);
      setEnd(next.length < 50);
    } catch (error) {
      setStatus((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card variant="blue" padding={4}>
      <VStack gap={3} as="section" aria-label="時間割の共有">
        <HStack gap={2} wrap="wrap" hAlign="between" vAlign="center">
          <Heading level={2}>時間割の共有</Heading>
          {!route && <Button label={open ? '閉じる' : '共有を開く'} isDisabled={busy} onClick={() => setOpen(!open)} />}
        </HStack>
        {open && !uid && <Text type="body">共有するにはマイ手帳にログインしてください。</Text>}
        {open && uid && !viewing && <HStack gap={2} wrap="wrap">
          <Button label="承認済みの相手に共有" variant={mode === 'friends' ? 'primary' : 'secondary'} isDisabled={busy} onClick={() => setMode('friends')} />
          <Button label="リンクで公開" variant={mode === 'link' ? 'primary' : 'secondary'} isDisabled={busy} onClick={() => setMode('link')} />
        </HStack>}
        {open && uid && mode === 'link' && <PublicTimetableSettings uid={uid} draft={draft} disabled={disabled} />}
        {open && uid && mode === 'friends' && (
          <VStack gap={2}>
            <Text type="body">1〜6時間目、持ち物、連絡メモを日付ごとに共有します。リンクは相手ごとに一度渡せば使い続けられます。</Text>
            {rooms === null && !status && <Text type="supporting">共有相手を読み込み中…</Text>}
            {!viewing && rooms?.length === 0 && <Text type="body">承認済みのチャット相手がいると共有できます。</Text>}
            {!viewing && rooms && rooms.length > 0 && (
              <label>
                共有相手{' '}
                <select value={chosen} disabled={busy} onChange={e => {setChosen(e.target.value); setStatus(''); setCopyValue('');}}>
                  <option value="">相手を選ぶ</option>
                  {rooms.map((item, index) => (
                    <option key={item.id} value={item.id}>{names[item.members.find(x => x !== uid) ?? ''] ?? `相手 ${index + 1}`}</option>
                  ))}
                </select>
              </label>
            )}
            {viewing && rooms && !room && <Text type="body">このリンクは、共有した人と承認済みの相手が使えます。</Text>}
            {room && (
              <HStack gap={2} wrap="wrap">
                {!viewing && <Button label={`${draft.date} の時間割を共有`} variant="primary" isLoading={busy} isDisabled={disabled} onClick={() => void release()} />}
                <Button label="使い続けるリンクをコピー" onClick={() => void copy()} />
              </HStack>
            )}
            {viewing && room && (
              <VStack gap={2}>
                {head === null && !status && <Text type="supporting">共有された時間割を読み込み中…</Text>}
                {dates.size > 0 && <label>共有済みの日付{' '}
                  <select value={dates.has(draft.date) ? draft.date : ''} onChange={e => e.target.value && onDate(e.target.value)}>
                    <option value="">日付を選ぶ</option>
                    {[...dates.keys()].sort().reverse().map(date => <option key={date}>{date}</option>)}
                  </select>
                </label>}
                {head && !received && <Text type="body">この日に届いた時間割はありません。上の日付切替から別の日を確認できます。</Text>}
                {received && (
                  <>
                    <Heading level={3}>{received.date} の時間割</Heading>
                    <ol>{received.lessons.map((l, i) => <li key={i}><strong>{l.subject || '未入力'}</strong>{l.room && ` ／ ${l.room}`}{l.materials && ` ／ 持ち物：${l.materials}`}</li>)}</ol>
                    {received.essentials && <Text type="body" className="class-notice-text">共通の持ち物　{received.essentials}</Text>}
                    {received.note && <Text type="body" className="class-notice-text">連絡メモ　{received.note}</Text>}
                    <Button label="自分の手帳に取り込む" variant="primary" isDisabled={disabled} onClick={() => onImport(received)} />
                  </>
                )}
                {head?.length === 50 && !end && <Button label="過去の共有をさらに読み込む" isLoading={busy} onClick={() => void loadOlder()} />}
              </VStack>
            )}
            {copyValue && <TextInput label="時間割の共有リンク" value={copyValue} onChange={() => {}} />}
          </VStack>
        )}
        {status && <Text type="body" role="status">{status}</Text>}
      </VStack>
    </Card>
  );
}
