import {useEffect, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Card} from '@astryxdesign/core/Card';
import {addDays, todayJST, validDate} from './model';
import type {SchoolDay} from './school-model';
import type {Timetable} from './timetable-share';
import {
  publicTimetableLink, publishPublicTimetable, readPublicShare, readPublicTimetable, setPublicShare, type PublicShare,
} from './public-timetable';

function permissionDenied(error: unknown) {
  return (error as {code?: string})?.code === 'permission-denied';
}

export function PublicTimetableSettings({uid, draft, disabled}: {uid: string; draft: SchoolDay; disabled: boolean}) {
  const [share, setShare] = useState<PublicShare | null>(null);
  const [ready, setReady] = useState(false);
  const [err, setErr] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [copiable, setCopiable] = useState(false);
  useEffect(() => {
    let live = true;
    readPublicShare(uid).then(value => {
      if (live) {setShare(value); setReady(true);}
    }).catch(error => {
      if (live) setErr(permissionDenied(error) ? 'リンク公開を利用できません。管理者が共有設定を有効にすると使えます。' : '共有設定を読み込めませんでした。');
    });
    return () => {live = false;};
  }, [uid]);

  async function changeAccess(enabled: boolean) {
    if (busy) return;
    if (enabled && !confirm('リンクを知っている人は、ログインなしで今までこのリンクに公開した時間割も見られます。リンク公開を開始しますか？')) return;
    setBusy(true);
    setStatus('');
    try {
      setShare(await setPublicShare(uid, enabled));
      setStatus(enabled ? 'リンク公開を開始しました。共有する日を選んで公開してください。' : 'リンクからの閲覧を停止しました。');
    } catch {
      setStatus('公開範囲を変更できませんでした。通信状態を確認してください。');
    } finally {setBusy(false);}
  }

  async function publish() {
    if (!share?.enabled || busy || disabled) return;
    setBusy(true);
    setStatus('');
    try {
      await publishPublicTimetable(share.token, draft);
      setStatus(`${draft.date} の時間割を公開しました。同じリンクから見られます。`);
    } catch (error) {
      setStatus(permissionDenied(error) ? 'リンク公開の設定を確認してください。' : (error as Error).message);
    } finally {setBusy(false);}
  }

  const link = share ? publicTimetableLink(window.location.href, share.token) : '';
  return (
    <VStack gap={2} as="section" aria-label="リンクの公開範囲">
      <Heading level={3}>リンクの公開範囲</Heading>
      <Text type="body">リンクを知っている人なら、ログインなしで見ることができます。公開する時間割には、個人名などクラス外に出せない内容を入れないでください。</Text>
      {err && <Text type="body" role="status">{err}</Text>}
      {!ready && !err && <Text type="supporting">設定を読み込み中…</Text>}
      {ready && (
        <>
          <Text type="body" weight="semibold">{share?.enabled ? '公開中（リンクを知っている人）' : 'リンク公開は停止中'}</Text>
          <HStack gap={2} wrap="wrap">
            <Button label={share?.enabled ? 'リンク公開を停止' : 'リンク公開を開始'} isDisabled={busy} onClick={() => void changeAccess(!share?.enabled)} />
            {share?.enabled && <Button label={`${draft.date} の時間割を公開`} variant="primary" isDisabled={disabled || busy} onClick={() => void publish()} />}
            {share?.enabled && <Button label="公開リンクをコピー" onClick={async () => {
              try {await navigator.clipboard.writeText(link); setStatus('公開リンクをコピーしました。');}
              catch {setCopiable(true);}
            }} />}
          </HStack>
          {copiable && share?.enabled && <TextInput label="公開リンク" value={link} onChange={() => {}} />}
        </>
      )}
      {status && <Text role="status" type="body">{status}</Text>}
    </VStack>
  );
}

export function PublicTimetablePage({token}: {token: string}) {
  const [date, setDate] = useState(() => addDays(todayJST(), 1));
  const [result, setResult] = useState<{date: string; timetable?: Timetable | null; error?: string}>();
  useEffect(() => {
    let live = true;
    readPublicTimetable(token, date).then(timetable => {
      if (live) setResult({date, timetable});
    }).catch(error => {
      if (live) setResult({date, error: permissionDenied(error) ? 'このリンクの公開は停止中か、リンクが無効です。' : '時間割を読み込めませんでした。再読み込みしてください。'});
    });
    return () => {live = false;};
  }, [token, date]);
  const current = result?.date === date ? result : undefined;
  return (
    <VStack gap={4} as="main" className="frame frame-top">
      <Heading level={1}>共有時間割</Heading>
      <Card padding={4}>
        <VStack gap={3}>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Button label="今日" onClick={() => setDate(todayJST())} />
            <Button label="明日" onClick={() => setDate(addDays(todayJST(), 1))} />
            <label>表示する日{' '}<input type="date" value={date} onChange={e => {if (validDate(e.target.value)) setDate(e.target.value);}} /></label>
          </HStack>
          {!current && <Text type="body" role="status">時間割を読み込み中…</Text>}
          {current?.error && <Text type="body" role="status">{current.error}</Text>}
          {current?.timetable === null && <Text type="body">この日付の時間割はまだ公開されていません。</Text>}
          {current?.timetable && (
            <>
              <Heading level={2}>{current.date} の時間割</Heading>
              <ul>{current.timetable.lessons.map((l, i) => <li key={i}><strong>{i + 1}限　{l.subject || '未入力'}</strong>{l.room && ` ／ ${l.room}`}{l.materials && ` ／ 持ち物：${l.materials}`}</li>)}</ul>
              {current.timetable.essentials && <Text type="body" className="class-notice-text">共通の持ち物　{current.timetable.essentials}</Text>}
              {current.timetable.note && <Text type="body" className="class-notice-text">連絡メモ　{current.timetable.note}</Text>}
            </>
          )}
        </VStack>
      </Card>
    </VStack>
  );
}
