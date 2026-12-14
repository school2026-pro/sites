import {useEffect, useMemo, useRef, useState} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Badge} from '@astryxdesign/core/Badge';
import {TextInput} from '@astryxdesign/core/TextInput';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';
import {Banner} from '@astryxdesign/core/Banner';
import {Item} from '@astryxdesign/core/Item';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Icon} from '@astryxdesign/core/Icon';
import {
  MagnifyingGlassIcon, PlusIcon, MinusIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon, ClockIcon, MapPinIcon,
} from '@heroicons/react/24/outline';
import {CAMPUS_GUIDE} from '../data/campus.js';
import {CampusMap, type CampusMapApi} from '../map/campus-map.js';
import {go} from '../lib/route';
import {norm} from '../lib/text';
import {PageHeader} from '../components/PageHeader';

const D = CAMPUS_GUIDE;
const BUILDINGS = ['すべて', '3号館', '2号館', '1号館', '体育館', '屋外'];
const nameOf = (b: string) => (b === 'すべて' ? '全体' : b);
const TYPE_GROUP: Record<string, string> = {
  science: 'special', music: 'special', home: 'special', art: 'special', technology: 'special', steam: 'special', lab: 'special', multipurpose: 'special',
  lc: 'space', library: 'space', fieldlab: 'space', wellbeing: 'space', studio: 'space',
  health: 'care', support: 'care', council: 'care',
  gym: 'outdoor', ground: 'outdoor', pool: 'outdoor',
};
const LEGEND: [string, string][] = [
  ['class', '普通教室'], ['special', '特別教室'], ['space', '学習スペース・図書館'], ['research', '教科の研究室'],
  ['care', '保健室・相談'], ['staff', '職員・事務'], ['outdoor', '体育館・屋外'], ['moved', 'プレハブ校舎から移動'], ['zone', 'Ⅲ期改修工事中（〜3/31）'],
];
const floorsOf = (b: string) => [...new Set(D.rooms.filter((r) => r.building === b).map((r) => r.floor))].sort();

export function CampusMapPage({roomId}: {roomId?: string}) {
  const hostRef = useRef<HTMLElement | null>(null);
  const mapRef = useRef<CampusMapApi | null>(null);
  const [building, setBuilding] = useState('すべて');
  const [floor, setFloor] = useState('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const choose = (b: string, f = 'all') => {
    const fl = b === 'すべて' || b === '屋外' ? 'all' : String(f);
    setBuilding(b);
    setFloor(fl);
    mapRef.current?.select(b, fl);
  };
  const chooseRef = useRef(choose);
  chooseRef.current = choose;

  // 地図の描画（配置図の座標をそのまま使う SVG）
  useEffect(() => {
    if (!hostRef.current) return;
    const api = CampusMap.mount(hostRef.current, {
      rooms: D.rooms.map((r) => ({...r, group: TYPE_GROUP[r.type]})),
      map: D.map,
      onSelectRoom: (id) => go(`#day/map/${encodeURIComponent(id)}`),
      onSelectBuilding: (b) => chooseRef.current(b),
      onSelectFloor: (b, f) => chooseRef.current(b, f),
    });
    mapRef.current = api;
    api.select('すべて');
    return () => { api.destroy(); mapRef.current = null; };
  }, []);

  // #day/map/<教室ID> で開いたときは、その教室の説明を出す
  useEffect(() => {
    if (!roomId) return;
    const r = D.rooms.find((x) => x.id === roomId);
    if (!r) return;
    setSelected(r.id);
    mapRef.current?.highlight(r.id);
    if (building !== r.building) choose(r.building, r.floor ? String(r.floor) : 'all');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const rows = useMemo(() => {
    const q = norm(query.replace(/[年組]/g, ''));
    if (q) return D.rooms.filter((r) => norm(`${r.name} ${r.label || ''} ${r.building} ${r.floor}階 ${r.id.replace('class-', '')}`.replace(/[年組]/g, '')).includes(q));
    return D.rooms.filter((r) => !['wc', 'stairs', 'elevator'].includes(r.type) &&
      (building === 'すべて' || r.building === building) && (floor === 'all' || String(r.floor) === floor));
  }, [query, building, floor]);
  useEffect(() => { mapRef.current?.setMatches(query ? rows.map((r) => r.id) : []); }, [rows, query]);
  useEffect(() => { requestAnimationFrame(() => mapRef.current?.select(building, floor)); /* 大きさが変わったら合わせ直す */ }, [expanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const room = selected ? D.rooms.find((r) => r.id === selected) : null;
  const desc = room ? D.descriptions[room.type] || D.descriptions.staff : null;
  const fs = building === 'すべて' || building === '屋外' ? [] : floorsOf(building);
  const close = () => {
    setSelected(null);
    if (window.location.hash.startsWith('#day/map/')) go('#day/map');
  };

  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader
        tone="cyan"
        sticker="🗺️ 新しい配置"
        eyebrow="R8年12月の配置"
        title="校内マップ"
        lead="建物と階をえらんで、教室をタップ。プレハブ校舎から移った教室もひと目でわかります。"
        actions={<Button label="学校の一日" href="#day" icon={<ClockIcon width={16} height={16} />} />}
      />

      <Card padding={0} elevation="low">
        <VStack gap={0} className={expanded ? 'cmap cmap-expanded' : 'cmap'}>
          <HStack gap={2} vAlign="center" wrap="wrap" padding={3}>
            <StackItem size="fill">
              <ToggleButtonGroup label="表示する建物" value={building} onChange={(v) => choose((v as string) ?? 'すべて')}>
                {BUILDINGS.map((b) => <ToggleButton key={b} value={b} label={nameOf(b)} />)}
              </ToggleButtonGroup>
            </StackItem>
          </HStack>
          {fs.length > 0 && (
            <HStack gap={2} vAlign="center" wrap="wrap" paddingInline={3} paddingBlockEnd={3}>
              <ToggleButtonGroup label="表示する階" value={floor} onChange={(v) => choose(building, (v as string) ?? 'all')} size="sm">
                <ToggleButton value="all" label="全階" />
                {fs.map((f) => <ToggleButton key={f} value={String(f)} label={`${f}階`} />)}
              </ToggleButtonGroup>
              <Text type="supporting" color="secondary">図では各階を並べて表示（実際は上下に重なっています）</Text>
            </HStack>
          )}
          <figure className="cmap-view">
            <figure ref={hostRef} className="cmap-host" aria-label="校内マップ" />
            <VStack gap={1.5} className="cmap-tools">
              <IconButton label="拡大" icon={<Icon icon={PlusIcon} />} onClick={() => mapRef.current?.zoomIn()} elevation="low" />
              <IconButton label="縮小" icon={<Icon icon={MinusIcon} />} onClick={() => mapRef.current?.zoomOut()} elevation="low" />
              <IconButton
                label={expanded ? '大きな表示を閉じる' : '地図を大きく表示'}
                icon={<Icon icon={expanded ? ArrowsPointingInIcon : ArrowsPointingOutIcon} />}
                onClick={() => setExpanded(!expanded)} elevation="low"
                variant={expanded ? 'primary' : 'secondary'}
              />
            </VStack>
          </figure>
          <HStack gap={3} wrap="wrap" padding={3}>
            {LEGEND.map(([k, t]) => (
              <HStack key={k} gap={1.5} vAlign="center">
                <i className={`sw sw-${k}`} aria-hidden="true" />
                <Text type="supporting" color="secondary">{t}</Text>
              </HStack>
            ))}
          </HStack>
        </VStack>
      </Card>
      <Text type="supporting" color="secondary">ドラッグで移動・2本指で拡大縮小（パソコンは Ctrl＋ホイール）。建物名をタップしても拡大できます。</Text>

      <VStack gap={3}>
        <HStack gap={2} vAlign="center" hAlign="between">
          <Heading level={2}>教室を探す</Heading>
          <Text type="supporting" color="secondary" role="status">{rows.length}件</Text>
        </HStack>
        <TextInput
          label="教室を検索" isLabelHidden placeholder="2A・保健室・サイエンスラボなど" type="search"
          value={query} onChange={setQuery} startIcon={MagnifyingGlassIcon} size="lg" hasClear
        />
        <Text type="supporting" color="secondary">
          {query ? `「${query}」の検索結果（全体から）。地図でも強調しています。` : `表示中：${nameOf(building)}${floor === 'all' ? '' : ` ${floor}階`}（トイレ・階段は地図で確認できます）`}
        </Text>
        {rows.length ? (
          <Grid columns={{minWidth: 220}} gap={2}>
            {rows.map((r) => (
              <Card key={r.id} padding={0}>
                <Item
                  onClick={() => go(`#day/map/${encodeURIComponent(r.id)}`)}
                  label={r.name}
                  description={r.floor ? `${r.building} ${r.floor}階` : '屋外'}
                  isSelected={selected === r.id}
                  endContent={r.moved ? <Badge variant="yellow" label="移動" /> : r.closed ? <Badge label="閉鎖" /> : undefined}
                />
              </Card>
            ))}
          </Grid>
        ) : (
          <EmptyState isCompact title="該当する教室がありません" description="別の言葉で探すか、建物を変えてみてください。" />
        )}
      </VStack>

      <Banner
        status="warning"
        title="Ⅲ期改修工事中（3/31まで）の配置です"
        description="保健室・サイエンスラボ・ミュージックラボ・家庭科室・事務室などは、配置図で「プレハブ校舎から移動」と色分けされています（地図では黄色の印）。工事中は通れる経路が変わることがあるので、学校の案内を優先してください。"
        collapsible={false}
      />
      <Text type="supporting" color="secondary">
        確認日：{D.checked}。教室名・位置・各階の並びは、学校の校舎配置図をもとに描いた案内用の図で、実測の間取りではありません。
      </Text>

      <Dialog isOpen={!!room} onOpenChange={(o) => !o && close()} width={480}>
        {room && desc && (
          <VStack gap={4}>
            <DialogHeader title={room.name} subtitle={room.building + (room.floor ? ` ${room.floor}階` : '・屋外')} onOpenChange={close} />
            {room.moved && <Banner status="warning" title="プレハブ校舎から移動した部屋です" description="以前の場所と間違えないようにしましょう。" collapsible={false} />}
            {room.closed && <Banner status="info" title="配置図では「閉鎖」と表示されています" collapsible={false} />}
            <VStack gap={1}>
              <Heading level={3}>{desc[0]}</Heading>
              <Text type="body">{desc[1]}</Text>
            </VStack>
            <MetadataList columns={3}>
              <MetadataListItem label="建物">{room.building}</MetadataListItem>
              <MetadataListItem label="階">{room.floor ? `${room.floor}階` : '屋外'}</MetadataListItem>
              <MetadataListItem label="根拠">校舎配置図（R8年12月）</MetadataListItem>
            </MetadataList>
            <Text type="supporting" color="secondary">{desc[2]} 用途の説明には一般的な役割を含みます。設備・使用学年・利用時間を断定するものではありません。</Text>
            <HStack>
              <Button
                label="地図でこの場所を見る" variant="primary" icon={<MapPinIcon width={16} height={16} />}
                onClick={() => {
                  const id = room.id;
                  close();
                  choose(room.building, room.floor ? String(room.floor) : 'all');
                  mapRef.current?.highlight(id);
                  hostRef.current?.scrollIntoView({block: 'center'});
                }}
              />
            </HStack>
          </VStack>
        )}
      </Dialog>
    </VStack>
  );
}
