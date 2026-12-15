import {useMemo, useState} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {Badge} from '@astryxdesign/core/Badge';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Banner} from '@astryxdesign/core/Banner';
import {Icon} from '@astryxdesign/core/Icon';
import {MagnifyingGlassIcon, BookOpenIcon, TrophyIcon} from '@heroicons/react/24/outline';
import {SCHOOL_DATA} from '../data/school-data.js';
import {AXES, AXIS_KEYS, isAxis} from '../lib/axes';
import {go} from '../lib/route';
import {norm} from '../lib/text';
import {PageHeader} from '../components/PageHeader';
import {useDetail} from '../components/Detail';

export function Teachers({mode, axis: axisArg}: {mode?: string; axis?: string}) {
  const rankMode = mode === 'rankings';
  const axis = isAxis(axisArg) ? axisArg : 'kindness';
  const teachers = SCHOOL_DATA.teachers;
  const detail = useDetail();
  const [q, setQ] = useState('');

  const rows = useMemo(
    () => teachers.filter((t) => norm(`${t.name} ${t.subject ?? ''}`).includes(norm(q))),
    [q, teachers],
  );
  const ranked = useMemo(
    () => teachers
      .filter((t) => Number.isFinite(t.votes?.[axis]) && t.votes![axis]! > 0)
      .sort((a, b) => b.votes![axis]! - a.votes![axis]!),
    [axis, teachers],
  );
  const top = ranked[0]?.votes?.[axis] || 1;

  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader tone="purple" sticker="📖 5つの見方" eyebrow="先生を知る" title="先生図鑑・ランキング" lead="生徒の声から、先生の個性と授業の楽しみ方を見つけよう。" />
      <TabList value={rankMode ? 'rankings' : 'directory'} onChange={(v) => go(v === 'rankings' ? '#teachers/rankings' : '#teachers')} hasDivider>
        <Tab value="directory" label="図鑑で探す" icon={<Icon icon={BookOpenIcon} size="sm" />} />
        <Tab value="rankings" label="ランキングで探す" icon={<Icon icon={TrophyIcon} size="sm" />} />
      </TabList>

      {!rankMode ? (
        <VStack gap={4}>
          <TextInput
            label="先生名・教科で検索" isLabelHidden placeholder="先生の名前・教科で探す"
            value={q} onChange={setQ} startIcon={MagnifyingGlassIcon} size="lg" hasClear type="search"
          />
          <Text type="supporting" color="secondary" role="status">{rows.length}人掲載</Text>
          {rows.length ? (
            <Grid columns={{minWidth: 240}} gap={3}>
              {rows.map((t) => (
                <ClickableCard key={t.id} label={`${t.name}の紹介`} onClick={() => detail.open(rows, rows.indexOf(t), 'teacher')} padding={4} height="100%">
                  <VStack gap={2}>
                    <Badge variant="blue" label={t.subject || '先生'} />
                    <Heading level={3}>{t.name}</Heading>
                    {t.summary && <Text type="body" color="secondary" maxLines={3}>{t.summary}</Text>}
                  </VStack>
                </ClickableCard>
              ))}
            </Grid>
          ) : (
            <EmptyState
              icon={<Icon icon={BookOpenIcon} size="lg" color="secondary" />}
              title={q ? '先生が見つかりませんでした' : '先生図鑑、ただいま準備中。'}
              description={q ? '名前や教科の条件を変えて、もう一度探してみてください。' : 'アンケートを集計し、先生の紹介や授業を楽しむコツを掲載します。'}
            />
          )}
        </VStack>
      ) : (
        <VStack gap={4}>
          <VStack gap={1}>
            <Heading level={2}>先生の魅力、5つの見方。</Heading>
            <Text type="body" color="secondary">{AXES[axis][1]}</Text>
          </VStack>
          <TabList value={axis} onChange={(v) => go(`#teachers/rankings/${v}`)} overflow="scroll">
            {AXIS_KEYS.map((k) => <Tab key={k} value={k} label={AXES[k][0]} />)}
          </TabList>
          <Heading level={3}>{AXES[axis][0]}ランキング</Heading>
          {ranked.length ? (
            <List hasDividers>
              {ranked.map((t, i) => {
                const v = t.votes![axis]!;
                const rank = ranked.findIndex((x) => x.votes![axis] === v) + 1; // 同票は同順位
                return (
                  <Item
                    key={t.id}
                    onClick={() => detail.open(ranked, i, 'teacher')}
                    startContent={<Text type="large" weight="bold" color={rank === 1 ? 'accent' : 'primary'} hasTabularNumbers>{rank}位</Text>}
                    label={t.name}
                    description={t.subject}
                    endContent={
                      <HStack gap={3} vAlign="center" width={180}>
                        <StackItem size="fill">
                          <ProgressBar label={`${t.name}の票数`} isLabelHidden value={Math.round((v / top) * 100)} />
                        </StackItem>
                        <Text type="body" hasTabularNumbers>{v}票</Text>
                      </HStack>
                    }
                  />
                );
              })}
            </List>
          ) : (
            <EmptyState
              icon={<Icon icon={TrophyIcon} size="lg" color="secondary" />}
              title="ランキングは集計準備中です。"
              description="回答を整理し、確認後に結果と集計条件を掲載します。"
            />
          )}
          <Text type="supporting" color="secondary">
            各項目で、授業を受けた先生を最大3人選ぶ方式です。同票は同順位。票数は担当生徒数などにも影響され、選ばれなかったことは評価の低さを意味しません。
          </Text>
        </VStack>
      )}

      <Banner
        status="info"
        title="優しさも、厳しさも、先生の一面。"
        description="5項目はそれぞれの魅力を知るためのもので、総合順位にはまとめません。"
        collapsible={false}
      />
    </VStack>
  );
}
