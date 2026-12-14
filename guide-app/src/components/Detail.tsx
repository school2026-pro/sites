import {createContext, useCallback, useContext, useMemo, useState, type ReactNode} from 'react';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {Token} from '@astryxdesign/core/Token';
import {Blockquote} from '@astryxdesign/core/Blockquote';
import {Divider} from '@astryxdesign/core/Divider';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';
import {ArrowLeftIcon, ArrowRightIcon} from '@heroicons/react/24/outline';
import type {Activity, Teacher} from '../data/school-data';
import {SCHOOL_DATA} from '../data/school-data.js';
import {AXES, AXIS_KEYS} from '../lib/axes';
import {SaveButton} from './SaveButton';

export type DetailKind = 'teacher' | 'clubs' | 'committees';
type Item = Teacher | Activity;
interface DetailState { list: Item[]; index: number; kind: DetailKind }

const DetailContext = createContext<{
  open: (list: Item[], index: number, kind: DetailKind) => void;
  openById: (id: string) => void;
}>({open: () => {}, openById: () => {}});

export const useDetail = () => useContext(DetailContext);

const UNIT: Record<DetailKind, [string, string]> = {
  teacher: ['先生図鑑', '先生'],
  clubs: ['部活動', '部活'],
  committees: ['委員会', '委員会'],
};

/** 先生・部活・委員会の詳しい紹介。前後の項目へ移動できる */
export function DetailProvider({children}: {children: ReactNode}) {
  const [state, setState] = useState<DetailState | null>(null);
  const [isOpen, setOpen] = useState(false);

  const open = useCallback((list: Item[], index: number, kind: DetailKind) => {
    if (!list[index]) return;
    setState({list, index, kind});
    setOpen(true);
  }, []);
  const openById = useCallback((id: string) => {
    for (const kind of ['clubs', 'committees', 'teachers'] as const) {
      const list = SCHOOL_DATA[kind] as Item[];
      const i = list.findIndex((x) => x.id === id);
      if (i >= 0) return open(list, i, kind === 'teachers' ? 'teacher' : kind);
    }
  }, [open]);
  const value = useMemo(() => ({open, openById}), [open, openById]);

  const item = state?.list[state.index];
  const kind = state?.kind ?? 'clubs';
  const teacher = kind === 'teacher';
  const [label, unit] = UNIT[kind];
  const pending = (text: string) => <Text type="body" color="secondary">{text}</Text>;

  return (
    <DetailContext.Provider value={value}>
      {children}
      <Dialog isOpen={isOpen && !!item} onOpenChange={setOpen} width={560} maxHeight="88dvh">
        {item && state && (
          <VStack gap={5}>
            <DialogHeader
              title={item.name}
              subtitle={label}
              onOpenChange={setOpen}
            />
            <HStack gap={2} wrap="wrap">
              <Badge
                variant={teacher ? 'blue' : kind === 'clubs' ? (item as Activity).category === '文化部' ? 'purple' : 'green' : 'orange'}
                label={(item as Teacher).subject || (item as Activity).category || '委員会'}
              />
            </HStack>
            <VStack gap={2}>
              <Heading level={3}>{teacher ? '授業の特徴' : '活動内容'}</Heading>
              {item.summary ? <Text type="body">{item.summary}</Text> : pending('アンケート集計後に掲載します。')}
            </VStack>
            {teacher ? (
              <VStack gap={2}>
                <Heading level={3}>授業を楽しむコツ</Heading>
                {(item as Teacher).tips ? <Text type="body">{(item as Teacher).tips}</Text> : pending('先輩の声を集めています。')}
              </VStack>
            ) : (
              <VStack gap={2}>
                <Heading level={3}>活動頻度・雰囲気</Heading>
                {(item as Activity).frequency ? <Text type="body">{(item as Activity).frequency}</Text> : pending('集計準備中です。')}
                {!!(item as Activity).atmosphere?.length && (
                  <HStack gap={1} wrap="wrap">
                    {(item as Activity).atmosphere!.map((a) => <Token key={a} label={a} size="sm" />)}
                  </HStack>
                )}
              </VStack>
            )}
            {teacher && (
              <VStack gap={2}>
                <Heading level={3}>5つの見方で見る</Heading>
                <MetadataList columns={2}>
                  {AXIS_KEYS.map((k) => {
                    const v = (item as Teacher).votes?.[k];
                    return (
                      <MetadataListItem key={k} label={AXES[k][0]}>
                        {Number.isFinite(v) ? `${v}票` : '集計準備中'}
                      </MetadataListItem>
                    );
                  })}
                </MetadataList>
                <Text type="supporting" color="secondary">アンケートで選ばれた票数です。能力の点数ではありません。</Text>
              </VStack>
            )}
            <VStack gap={2}>
              <Heading level={3}>先輩の声</Heading>
              {item.voices?.length
                ? item.voices.map((v, i) => <Blockquote key={i}>{v}</Blockquote>)
                : pending('確認した内容から、順次紹介します。')}
            </VStack>
            {!teacher && (
              <HStack gap={3} vAlign="center" wrap="wrap">
                <SaveButton id={item.id} />
                <Button label="気になるリストで見比べる" variant="ghost" href="#saved" onClick={() => setOpen(false)} />
              </HStack>
            )}
            {state.list.length > 1 && (
              <>
                <Divider />
                <HStack gap={2} vAlign="center">
                  <Button
                    label={`前の${unit}`}
                    variant="ghost"
                    icon={<ArrowLeftIcon width={16} height={16} />}
                    isDisabled={state.index === 0}
                    onClick={() => setState({...state, index: state.index - 1})}
                  />
                  <StackItem size="fill">
                    <Text type="supporting" color="secondary" justify="center" display="block">
                      {state.index + 1} / {state.list.length}
                    </Text>
                  </StackItem>
                  <Button
                    label={`次の${unit}`}
                    variant="ghost"
                    endContent={<ArrowRightIcon width={16} height={16} />}
                    isDisabled={state.index === state.list.length - 1}
                    onClick={() => setState({...state, index: state.index + 1})}
                  />
                </HStack>
              </>
            )}
          </VStack>
        )}
      </Dialog>
    </DetailContext.Provider>
  );
}
