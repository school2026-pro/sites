import {useState} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {Table} from '@astryxdesign/core/Table';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {Link} from '@astryxdesign/core/Link';
import {Banner} from '@astryxdesign/core/Banner';
import {MapIcon} from '@heroicons/react/24/outline';
import {CAMPUS_GUIDE} from '../data/campus.js';
import type {ScheduleRow} from '../data/campus';
import {DAY_KEYS, fmtRange, timeline, tokyoNow} from '../lib/today';
import {go} from '../lib/route';
import {PageHeader} from '../components/PageHeader';

const D = CAMPUS_GUIDE;
const DAY_IDS = D.days.map((d) => d[0]);
const PERIODS = ['予鈴', '朝の会', '1校時', '2校時', '3校時', '4校時', '昼の時間', '5校時', '6校時', '清掃', '帰りの会', 'ER（オープンエンド）', '放課後', '完全下校'];

type Detail = {title: string; rows: [string, ScheduleRow][]};

export function Day({day}: {day?: string}) {
  const now = tokyoNow();
  const todayKey = DAY_KEYS[now.weekday];
  const selected = day && DAY_IDS.includes(day) ? day : todayKey ?? 'mon';
  const [view, setView] = useState<'day' | 'week'>('day');
  const [detail, setDetail] = useState<Detail | null>(null);
  const rows = timeline(selected);
  const isToday = selected === todayKey;
  const m = now.minutes;
  const dayInfo = D.days.find((d) => d[0] === selected)!;

  const openOne = (r: ScheduleRow) => setDetail({title: r.name, rows: [[dayInfo[1], r]]});
  const openAll = (name: string) =>
    setDetail({
      title: name,
      rows: D.days.flatMap(([k, label]) => {
        const r = D.schedule(k).find((x) => x.name === name);
        return r ? [[label, r] as [string, ScheduleRow]] : [];
      }),
    });

  type WeekRow = {id: string; name: string} & Record<string, string>;
  const week: WeekRow[] = PERIODS.map((name) => ({
    id: name, name,
    ...Object.fromEntries(DAY_IDS.map((k) => {
      const r = D.schedule(k).find((x) => x.name === name);
      return [k, r ? fmtRange(r) : '—'];
    })),
  }));

  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader
        tone="teal"
        sticker="⏰ 月〜金"
        eyebrow="学校の資料から知る"
        title="学校の一日"
        lead="曜日をえらんで、一日の流れを確認。予定をタップすると説明が開きます。"
        actions={<Button label="校内マップ" href="#day/map" icon={<MapIcon width={16} height={16} />} />}
      />
      <TabList value={view} onChange={(v) => setView(v as 'day' | 'week')} hasDivider>
        <Tab value="day" label="曜日ごと" />
        <Tab value="week" label="一週間を見比べる" />
      </TabList>

      {view === 'day' ? (
        <VStack gap={4}>
          <SegmentedControl label="曜日" value={selected} onChange={(v) => go(`#day/${v}`)} layout="fill" size="lg">
            {D.days.map(([k, label]) => (
              <SegmentedControlItem key={k} value={k} label={label.slice(0, 1)} />
            ))}
          </SegmentedControl>
          <HStack gap={2} vAlign="center">
            <Heading level={2}>{dayInfo[1]}</Heading>
            <Badge variant="blue" label={dayInfo[2]} />
            {isToday && <Badge variant="green" label="今日" />}
          </HStack>
          <Card padding={2}>
            <List hasDividers>
              {rows.map((r) => {
                const isNow = isToday && r.s !== null && r.e !== null && r.e > r.s && m >= r.s && m < r.e;
                return (
                  <Item
                    key={r.id}
                    onClick={() => openOne(r)}
                    isSelected={isNow}
                    startContent={
                      <VStack width={92}>
                        <Text type="body" weight="semibold" hasTabularNumbers>{r.start}</Text>
                        {r.end && r.end !== r.start && (
                          <Text type="supporting" color="secondary" hasTabularNumbers>〜{r.name.startsWith('ER') ? `（${r.end}）` : r.end}</Text>
                        )}
                      </VStack>
                    }
                    label={r.name}
                    description={r.text}
                    descriptionLines={1}
                    endContent={isNow ? <Badge variant="blue" label="いま" /> : undefined}
                  />
                );
              })}
            </List>
          </Card>
        </VStack>
      ) : (
        <VStack gap={3}>
          <Text type="supporting" color="secondary">予定の名前をタップすると、曜日ごとの説明を見比べられます。横にスクロールできます。</Text>
          <Card padding={0}>
            <Table<WeekRow>
              data={week}
              idKey="id"
              density="compact"
              isStriped
              columns={[
                {key: 'name', header: '予定', width: {type: 'pixel', value: 150}, renderCell: (r) => (
                  <Link href="#day" onClick={(e) => { e.preventDefault(); openAll(r.name); }}>{r.name.replace('（オープンエンド）', '')}</Link>
                )},
                ...D.days.map(([k, label]) => ({
                  key: k, header: label.slice(0, 1), width: {type: 'proportional', value: 1, minWidth: 96} as const,
                  renderCell: (r: WeekRow) => <Text type="body" hasTabularNumbers color={r[k] === '—' ? 'secondary' : 'primary'}>{r[k]}</Text>,
                })),
              ]}
            />
          </Card>
        </VStack>
      )}

      <Banner
        status="info"
        title="通常日課の時刻です"
        description="水曜日のERは「14:05〜（15:55）オープンエンド」で、終了時刻は固定ではありません。完全下校は通常17:00、木曜日16:45（公式の試合前3週間は18:00との注記あり）。行事・テスト期間は異なります。"
        collapsible={false}
      />
      <HStack gap={3} wrap="wrap">
        <Link href={D.sources.daily} isExternalLink>日課表の原図</Link>
        <Link href={D.sources.feature} isExternalLink>学校公式の教育の特徴</Link>
      </HStack>

      <Dialog isOpen={!!detail} onOpenChange={(o) => !o && setDetail(null)} width={480}>
        {detail && (
          <VStack gap={4}>
            <DialogHeader title={detail.title} subtitle="学校の一日" onOpenChange={() => setDetail(null)} />
            {detail.rows.map(([label, r]) => (
              <VStack key={label} gap={1}>
                <HStack gap={2} vAlign="center">
                  {detail.rows.length > 1 && <Text type="label">{label}</Text>}
                  <StackItem size="fill"><Text type="body" weight="semibold" hasTabularNumbers>{fmtRange(r)}</Text></StackItem>
                </HStack>
                <Text type="body" color="secondary">{r.text}</Text>
              </VStack>
            ))}
            <Link href={detail.title.startsWith('ER') ? D.sources.er : D.sources.daily} isExternalLink>公式資料で確認</Link>
          </VStack>
        )}
      </Dialog>
    </VStack>
  );
}
