import {Button} from '@astryxdesign/core/Button';
import {useToast} from '@astryxdesign/core/Toast';
import {BookmarkIcon} from '@heroicons/react/24/outline';
import {BookmarkIcon as BookmarkSolid} from '@heroicons/react/24/solid';
import {groupOf, SAVE_LIMIT, toggleSaved, useSaved} from '../lib/saved';

/** 部活・委員会を「気になるリスト」に入れる・外すボタン */
export function SaveButton({id, size = 'md'}: {id: string; size?: 'sm' | 'md'}) {
  const saved = useSaved();
  const showToast = useToast();
  const active = saved.includes(id);
  return (
    <Button
      label={active ? 'メモ済み' : '気になる'}
      size={size}
      variant={active ? 'primary' : 'secondary'}
      icon={active ? <BookmarkSolid width={16} height={16} /> : <BookmarkIcon width={16} height={16} />}
      aria-pressed={active}
      onClick={() => {
        const r = toggleSaved(id);
        showToast({
          uniqueID: 'saved',
          body: r.ok
            ? `${r.name}を${r.added ? 'メモしました' : 'リストから外しました'}`
            : `${groupOf(id) === 'clubs' ? '部活' : '委員会'}のメモは${SAVE_LIMIT}件まで。リストから外すと入れ替えられます。`,
        });
      }}
    />
  );
}
