import {useMemo, useRef, useState} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Banner} from '@astryxdesign/core/Banner';
import {Icon} from '@astryxdesign/core/Icon';
import {Link} from '@astryxdesign/core/Link';
import {MagnifyingGlassIcon, SparklesIcon, ArrowRightIcon, ArrowsRightLeftIcon, TrophyIcon} from '@heroicons/react/24/outline';
import {SCHOOL_DATA} from '../data/school-data.js';
import type {Activity} from '../data/school-data';
import {norm, reading} from '../lib/text';
import {useSaved} from '../lib/saved';
import {PageHeader} from '../components/PageHeader';
import {SaveButton} from '../components/SaveButton';
import {IconTile} from '../components/IconTile';
import {PaintBrushIcon, ClipboardDocumentCheckIcon} from '@heroicons/react/24/outline';
import {useDetail} from '../components/Detail';

type Type = 'clubs' | 'committees';
const state: Record<Type, {q: string; cat: string}> = {clubs: {q: '', cat: 'すべて'}, committees: {q: '', cat: 'すべて'}};

function ActivityCard({item, onOpen}: {item: Activity; onOpen: () => void}) {
  const club = !!item.category;
  return (
    <span className="lift">
    <Card padding={4} height="100%">
      <VStack gap={3} height="100%">
        <HStack gap={3} vAlign="center">
          <IconTile
            icon={!club ? ClipboardDocumentCheckIcon : item.category === '文化部' ? PaintBrushIcon : TrophyIcon}
            tone={!club ? 'orange' : item.category === '文化部' ? 'purple' : 'green'}
          />
          <VStack gap={0.5}>
            <Heading level={3}>{item.name}</Heading>
            {club && <Text type="supporting" color="secondary">{item.category}</Text>}
          </VStack>
        </HStack>
        <Text type="supporting" color="secondary" maxLines={3}>{item.summary || '活動内容と先輩の声は、アンケート集計後に掲載します。'}</Text>
        <StackItem size="fill"><VStack /></StackItem>
        <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
          <Button label="詳しく見る" variant="ghost" size="sm" onClick={onOpen} endContent={<ArrowRightIcon width={14} height={14} />} />
          <SaveButton id={item.id} size="sm" />
        </HStack>
      </VStack>
    </Card>
    </span>
  );
}

export function Activities({type}: {type: Type}) {
  const club = type === 'clubs';
  const items = SCHOOL_DATA[type];
  const [q, setQ] = useState(state[type].q);
  const [cat, setCat] = useState(state[type].cat);
  state[type] = {q, cat};
  const saved = useSaved();
  const detail = useDetail();
  const lastPick = useRef<string | null>(null);

  const rows = useMemo(() => {
    const n = norm(q);
    return items.filter((x) =>
      (norm(x.name).includes(n) || reading(x.name).includes(n)) && (!club || cat === 'すべて' || x.category === cat));
  }, [q, cat, items, club]);
  const open = (item: Activity) => detail.open(rows, rows.indexOf(item), type);
  const groups = club && cat === 'すべて'
    ? (['運動部', '文化部'] as const).map((c) => [c, rows.filter((x) => x.category === c)] as const).filter(([, g]) => g.length)
    : [[null, rows] as const];
  const unit = club ? '部活' : '委員会';

  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader
        tone={club ? 'green' : 'orange'}
        sticker={club ? `⚽️ ${items.length}の部活` : `📋 ${items.length}の委員会`}
        eyebrow={club ? '放課後を楽しむ' : '学校に関わる'}
        title={club ? '部活動ガイド' : '委員会ガイド'}
        lead={club ? '活動の様子や先輩の声から、気になる部活を探そう。' : 'どんな仕事？ やってみてどう？ 経験した生徒の声を集めます。'}
      />
      <Card variant="yellow" padding={5}>
        <HStack gap={4} vAlign="center" wrap="wrap">
          <Icon icon={SparklesIcon} color="accent" size="lg" />
          <StackItem size="fill">
            <VStack gap={1}>
              <Heading level={2}>どこから探すか、迷ったら。</Heading>
              <Text type="body" color="secondary">5つの質問で、興味や好みから候補を探せます。</Text>
            </VStack>
          </StackItem>
          <Button label={`${unit}診断をはじめる`} variant="primary" size="lg" href={`#${type}/quiz`} endContent={<ArrowRightIcon width={16} height={16} />} />
        </HStack>
      </Card>

      <VStack gap={3}>
        <TextInput
          label={`${unit}の名前で検索`} isLabelHidden placeholder={`${unit}の名前で探す`} type="search"
          value={q} onChange={setQ} startIcon={MagnifyingGlassIcon} size="lg" hasClear
        />
        <HStack gap={3} vAlign="center" wrap="wrap" hAlign="between">
          {club ? (
            <SegmentedControl label="部の種類" value={cat} onChange={setCat}>
              {['すべて', '運動部', '文化部'].map((c) => (
                <SegmentedControlItem
                  key={c} value={c}
                  label={`${c} ${c === 'すべて' ? items.length : items.filter((x) => x.category === c).length}`}
                />
              ))}
            </SegmentedControl>
          ) : <Text type="supporting" color="secondary" role="status">{rows.length}件</Text>}
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Button
              label="ひとつ、おまかせで見る" variant="ghost" icon={<ArrowsRightLeftIcon width={16} height={16} />}
              isDisabled={!rows.length}
              onClick={() => {
                const pool = rows.length > 1 ? rows.filter((x) => x.id !== lastPick.current) : rows;
                const pick = pool[Math.floor(Math.random() * pool.length)];
                lastPick.current = pick.id;
                open(pick);
              }}
            />
            <Link href="#saved">気になるリスト（{saved.length}）</Link>
          </HStack>
        </HStack>
        {club && <Text type="supporting" color="secondary" role="status">{rows.length}件</Text>}
      </VStack>

      {rows.length ? (
        <VStack gap={6}>
          {groups.map(([title, g]) => (
            <VStack key={title ?? 'all'} gap={3}>
              {title && (
                <HStack gap={2} vAlign="center">
                  <Heading level={2}>{title}</Heading>
                  <Badge label={String(g.length)} />
                </HStack>
              )}
              <Grid columns={{minWidth: 240}} gap={3}>
                {g.map((x) => <ActivityCard key={x.id} item={x} onOpen={() => open(x)} />)}
              </Grid>
            </VStack>
          ))}
        </VStack>
      ) : (
        <EmptyState
          icon={<Icon icon={TrophyIcon} size="lg" color="secondary" />}
          title="該当する活動がありません。"
          description="検索する言葉や、部の種類を変えてお試しください。"
        />
      )}
      {items.every((x) => !x.summary) && (
        <Banner status="info" title="いまは名称だけを掲載しています" description="活動内容・頻度・雰囲気と先輩の声は、アンケート集計後に順次掲載します。" collapsible={false} />
      )}
    </VStack>
  );
}
