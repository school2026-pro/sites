import {VStack} from '@astryxdesign/core/Stack';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {ClockIcon, MapIcon} from '@heroicons/react/24/outline';
import {PageHeader} from '../components/PageHeader';
import {Timetable} from './Day';
import {CampusMapPanel} from './CampusMapPage';

/**
 * まなびやナビ（学校の説明）：時間割と校内マップをひとつに。
 * URL は旧版と同じ（#day・#day/<曜日>・#day/map・#day/map/<教室ID>）。
 */
export function SchoolGuide({mode, arg}: {mode?: string; arg?: string}) {
  const tab = mode === 'map' ? 'map' : 'timetable';
  return (
    <VStack gap={5} className="frame frame-top">
      <PageHeader
        tone="teal"
        sticker="🧭 学校の説明書"
        eyebrow="時間割と校内マップ"
        title="まなびやナビ"
        lead="いつ・どこで・なにをするか。一日の流れと教室の場所を、ここでまとめて確認できます。"
      />
      <TabList value={tab} onChange={() => { /* タブは href で切り替える */ }} hasDivider size="lg">
        <Tab value="timetable" label="時間割" href="#day" icon={<ClockIcon width={18} height={18} />} />
        <Tab value="map" label="校内マップ" href="#day/map" icon={<MapIcon width={18} height={18} />} />
      </TabList>
      {tab === 'map' ? <CampusMapPanel roomId={arg} /> : <Timetable day={mode} />}
    </VStack>
  );
}
