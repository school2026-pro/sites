import {useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {classNotice, noticeLink, readClassNotice, type ClassNotice} from './class-notice';

export default function ClassNoticePanel({date, disabled, onImport, onTask}: {
  date: string;
  disabled: boolean;
  onImport: (notice: ClassNotice) => string;
  onTask?: (notice: ClassNotice) => string;
}) {
  const [{notice, invalid}] = useState(() => readClassNotice(window.location.hash));
  const [compose, setCompose] = useState(false);
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [materials, setMaterials] = useState('');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState('');

  async function share() {
    setLink('');
    try {
      const url = noticeLink(classNotice({date, sender, message, materials}), window.location.href);
      setLink(url);
      try {
        await navigator.clipboard.writeText(url);
        setStatus('リンクをコピーしました。クラスの連絡先に貼り付けてください。');
      } catch {
        setStatus('下のリンクを選択してコピーしてください。');
      }
    } catch (error) {
      setStatus((error as Error).message);
    }
  }

  return (
    <section className="class-notice" aria-label="クラス連絡">
      <Card variant="blue" padding={4}>
        <VStack gap={3}>
          <HStack gap={2} wrap="wrap" hAlign="between" vAlign="center">
            <Heading level={2}>クラス連絡</Heading>
            <Button label={compose ? '入力欄を閉じる' : '共有リンクを作る'} onClick={() => {setCompose(!compose); setStatus('');}} />
          </HStack>
          {invalid && <Text type="body">この連絡リンクを読み込めませんでした。共有元に確認してください。</Text>}
          {notice && (
            <VStack gap={2}>
              <Text type="body" weight="semibold">{notice.date} の連絡{notice.sender ? `（発信元の記入：${notice.sender}）` : ''}</Text>
              {notice.message && <Text type="body" className="class-notice-text">{notice.message}</Text>}
              {notice.materials && <Text type="body" className="class-notice-text">持ち物　{notice.materials}</Text>}
              <Text type="supporting" color="secondary">共有元と対象日を確かめてください。追加後は手帳の保存ボタンで確定します。</Text>
              <HStack gap={2} wrap="wrap">
                <Button label="持ち物・連絡メモに追加" variant="primary" isDisabled={disabled || date !== notice.date} onClick={() => setStatus(onImport(notice))} />
                {notice.message && onTask && <Button label="予定として追加" isDisabled={disabled || date !== notice.date} onClick={() => setStatus(onTask(notice))} />}
              </HStack>
            </VStack>
          )}
          {!notice && !compose && <Text type="body">持ち物や提出の連絡を、確認してから手帳に追加できます。</Text>}
          {compose && (
            <VStack gap={2}>
              <Text type="body">対象日　{date}。リンクを受け取った人は連絡を読めます。個人名や非公開の内容は入力しないでください。</Text>
              <TextInput label="発信元の表示（任意）" value={sender} onChange={v => {setSender(v.slice(0, 28)); setLink('');}} />
              <TextArea label="連絡・提出メモ" value={message} maxLength={180} rows={2} onChange={v => {setMessage(v); setLink('');}} />
              <TextArea label="持ち物（改行または「、」で区切る）" value={materials} maxLength={120} rows={2} onChange={v => {setMaterials(v); setLink('');}} />
              <Button label="リンクを作ってコピー" variant="primary" onClick={() => void share()} />
              {link && <TextInput label="共有リンク" value={link} onChange={() => {}} />}
            </VStack>
          )}
          {status && <Text type="body" role="status">{status}</Text>}
        </VStack>
      </Card>
    </section>
  );
}
