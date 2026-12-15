import {useEffect, useState} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Heading} from '@astryxdesign/core/Heading';
import {Badge} from '@astryxdesign/core/Badge';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {ArrowRightIcon} from '@heroicons/react/24/outline';
import {fmtRange, JP_DAYS, todayState, tokyoNow} from '../lib/today';

/** ホームの「今日の日課」。30秒ごとに、いま・つぎの予定を更新する */
export function TodayCard() {
  const [now, setNow] = useState(() => tokyoNow());
  useEffect(() => {
    const t = setInterval(() => setNow(tokyoNow()), 30000);
    return () => clearInterval(t);
  }, []);
  const {dayKind, state} = todayState(now);
  const date = `${now.month}月${now.day}日（${JP_DAYS[now.weekday]}）`;

  let label = '';
  let main = '';
  let side = '';
  let next: string | null = null;
  if (state.kind === 'holiday') {
    label = '今日は'; main = 'お休み';
    next = `月曜日は ${state.first.name} ${state.first.start} から`;
  } else if (state.kind === 'before') {
    label = 'まもなく'; main = state.next.name; side = state.next.start;
  } else if (state.kind === 'now') {
    label = 'いま'; main = state.current.name; side = fmtRange(state.current);
    if (state.next) next = `つぎ：${state.next.name} ${fmtRange(state.next)}`;
  } else if (state.kind === 'break') {
    label = 'いま'; main = '休み時間'; side = `あと${state.wait}分`;
    next = `つぎ：${state.next.name} ${fmtRange(state.next)}`;
  } else {
    label = '今日の日課は'; main = 'おしまい'; next = 'おつかれさまでした。';
  }

  return (
    <Card padding={5} elevation="low" height="100%">
      <VStack gap={4} height="100%">
        <HStack gap={2} vAlign="center" hAlign="between">
          <Text type="label" color="secondary">今日の日課</Text>
          {dayKind && <Badge variant="blue" label={dayKind} />}
        </HStack>
        <VStack gap={1}>
          <Text type="supporting" color="secondary">{date}・{label}</Text>
          <HStack gap={3} vAlign="end" wrap="wrap">
            <Heading level={2} type="display-3">{main}</Heading>
            {side && <Text type="large" color="secondary" hasTabularNumbers>{side}</Text>}
          </HStack>
        </VStack>
        {state.kind === 'now' && (
          <ProgressBar
            label={`${state.current.name}の経過`}
            value={state.pct}
            hasValueLabel
            formatValueLabel={() => `あと${state.rest}分`}
          />
        )}
        {next && <Text type="body" color="secondary">{next}</Text>}
        <StackItem size="fill"><VStack /></StackItem>
        <Divider />
        <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
          <Text type="supporting" color="secondary">通常日課の場合。行事・テスト期間は異なります。</Text>
          <Button label="一週間の日課" variant="ghost" size="sm" href="#day" endContent={<ArrowRightIcon width={14} height={14} />} />
        </HStack>
      </VStack>
    </Card>
  );
}
