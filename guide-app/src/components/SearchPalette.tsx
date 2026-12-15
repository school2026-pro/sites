import {useEffect} from 'react';
import {CommandPalette} from '@astryxdesign/core/CommandPalette';
import {CommandPaletteInput} from '@astryxdesign/core/CommandPalette';
import {HStack, VStack, StackItem} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {searchSource, type SearchItem} from '../lib/search';
import {go} from '../lib/route';
import {useDetail} from './Detail';

const KIND_COLOR: Record<string, 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'cyan' | 'neutral'> = {
  ページ: 'blue', 部活動: 'green', 委員会: 'orange', 先生: 'purple', ランキング: 'purple', 日課: 'teal', '教室・場所': 'cyan',
};

/** サイト内検索。「/」キーかヘッダーの検索ボタンで開く */
export function SearchPalette({isOpen, onOpenChange}: {isOpen: boolean; onOpenChange: (v: boolean) => void}) {
  const detail = useDetail();
  // 候補を選ばずに Enter を押したときは、いちばん上の候補を開く
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      if (document.querySelector('.astryx-command-palette-item[data-highlighted]')) return;
      const first = document.querySelector<HTMLElement>('.astryx-command-palette-item');
      if (first) {
        e.preventDefault();
        first.click();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [isOpen]);
  const choose = (item: SearchItem | undefined) => {
    if (!item?.auxiliaryData) return;
    const {href, openId} = item.auxiliaryData;
    onOpenChange(false);
    if (href.startsWith('#')) go(href);
    else window.location.href = href;
    if (openId) setTimeout(() => detail.openById(openId), 50);
  };
  return (
    <CommandPalette<SearchItem>
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      label="サイト内検索"
      searchSource={searchSource}
      input={<CommandPaletteInput placeholder="部活・委員会・教室・ページを探す" />}
      emptySearchText="見つかりませんでした。短い言葉や、別の言い方でも探してみてください。"
      emptyBootstrapText="ひらがなでも探せます"
      onValueChange={(id) => choose(lastItems.get(id))}
      renderItem={(item) => {
        lastItems.set(item.id, item);
        const a = item.auxiliaryData!;
        return (
          <HStack gap={3} vAlign="center" width="100%">
            <StackItem size="fill">
              <VStack gap={0.5}>
                <Text type="body" weight="medium">{item.label}</Text>
                {a.sub && <Text type="supporting" color="secondary" maxLines={1}>{a.sub}</Text>}
              </VStack>
            </StackItem>
            <Badge variant={KIND_COLOR[a.kind] ?? 'neutral'} label={a.kind} />
          </HStack>
        );
      }}
    />
  );
}

// 選ばれた ID から項目を引くための控え（renderItem で表示した項目を覚えておく）
const lastItems = new Map<string, SearchItem>();
