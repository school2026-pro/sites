import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Table} from '@astryxdesign/core/Table';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Link} from '@astryxdesign/core/Link';
import {ArrowRightIcon} from '@heroicons/react/24/outline';
import {SCHOOL_DATA} from '../data/school-data.js';
import type {Activity} from '../data/school-data';
import {isPersistent, useSaved} from '../lib/saved';
import {PageHeader} from '../components/PageHeader';
import {SaveButton} from '../components/SaveButton';
import {useDetail} from '../components/Detail';

const FIELDS: [string, (x: Activity) => string][] = [
  ['種類', (x) => x.category || '委員会'],
  ['活動内容', (x) => x.summary || '集計準備中'],
  ['活動頻度', (x) => x.frequency || '集計準備中'],
  ['雰囲気', (x) => x.atmosphere?.join(' / ') || '集計準備中'],
];

function Compare({type}: {type: 'clubs' | 'committees'}) {
  const saved = useSaved();
  const detail = useDetail();
  const items = SCHOOL_DATA[type].filter((x) => saved.includes(x.id));
  const label = type === 'clubs' ? '部活' : '委員会';
  if (!items.length) {
    return (
      <EmptyState
        isCompact title={`まだ${label}のメモはありません。`}
        actions={<Button label={`${label}を探す`} href={`#${type}`} endContent={<ArrowRightIcon width={14} height={14} />} />}
      />
    );
  }
  type Row = {id: string; field: string} & Record<string, string>;
  const data: Row[] = FIELDS.map(([field, get]) => ({
    id: field, field, ...Object.fromEntries(items.map((x) => [x.id, get(x)])),
  }));
  data.push({id: 'save', field: '気になるメモ'} as Row);
  return (
    <VStack gap={2}>
      {items.length === 1 && <Text type="supporting" color="secondary">もう1件メモすると、並べて見比べられます。</Text>}
      <Card padding={0}>
        <Table<Row>
          data={data}
          idKey="id"
          verticalAlign="top"
          columns={[
            {key: 'field', header: '見比べる項目', width: {type: 'pixel', value: 140}, renderCell: (r) => <Text type="label">{r.field}</Text>},
            ...items.map((x) => ({
              key: x.id,
              header: <Link href="#saved" onClick={(e) => { e.preventDefault(); detail.open(items, items.indexOf(x), type); }}>{x.name}</Link>,
              renderCell: (r: Row) => (r.id === 'save' ? <SaveButton id={x.id} size="sm" /> : <Text type="body">{r[x.id]}</Text>),
            })),
          ]}
        />
      </Card>
    </VStack>
  );
}

export function Saved() {
  return (
    <VStack gap={8} className="frame frame-top">
      <PageHeader tone="yellow" sticker="📌 3件ずつ" eyebrow="気になるリスト" title="気になる活動を、見比べよう。" lead="部活も委員会も、それぞれ3件まで。気になった理由を思い出しながら、じっくり選ぼう。" />
      <Text type="supporting" color="secondary">
        {isPersistent ? 'メモはこのブラウザだけに保存します。名前や診断回答は保存しません。' : 'この画面を開いている間だけメモします。'}
      </Text>
      <VStack gap={3}><Heading level={2}>部活のメモ</Heading><Compare type="clubs" /></VStack>
      <VStack gap={3}><Heading level={2}>委員会のメモ</Heading><Compare type="committees" /></VStack>
      <Text type="supporting" color="secondary">活動内容・頻度・雰囲気は、アンケート集計後に順次掲載します。「集計準備中」は活動がないという意味ではありません。</Text>
      <HStack gap={2} wrap="wrap">
        <Button label="部活をもっと探す" href="#clubs" />
        <Button label="委員会をもっと探す" href="#committees" />
      </HStack>
    </VStack>
  );
}
