import {useState} from 'react';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Badge} from '@astryxdesign/core/Badge';
import {Blockquote} from '@astryxdesign/core/Blockquote';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {ToggleButton, ToggleButtonGroup} from '@astryxdesign/core/ToggleButton';
import {Icon} from '@astryxdesign/core/Icon';
import {ChatBubbleLeftRightIcon} from '@heroicons/react/24/outline';
import {SCHOOL_DATA} from '../data/school-data.js';
import {PageHeader} from '../components/PageHeader';

const CATS = ['すべて', 'よかったこと', '大変なこと', '改善アイデア', '新入生へ一言'];

export function Voices() {
  const all = SCHOOL_DATA.voices;
  const [cat, setCat] = useState('すべて');
  const rows = all.filter((v) => cat === 'すべて' || v.category === cat);
  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader tone="pink" sticker="💬 本音" eyebrow="先輩たちの声" title="この学校、実際どう？" lead="楽しいことも、大変なことも。学校生活の本音と、新入生へのアドバイス。" />
      <ToggleButtonGroup label="声の種類" value={cat} onChange={(v) => setCat((v as string) ?? 'すべて')}>
        {CATS.map((c) => (
          <ToggleButton key={c} value={c} label={`${c} ${c === 'すべて' ? all.length : all.filter((v) => v.category === c).length}`} />
        ))}
      </ToggleButtonGroup>
      {rows.length ? (
        <Grid columns={{minWidth: 280}} gap={3}>
          {rows.map((v, i) => (
            <Card key={i} padding={4}>
              <VStack gap={2}>
                <Badge label={v.category} variant="blue" />
                <Blockquote>{v.text}</Blockquote>
              </VStack>
            </Card>
          ))}
        </Grid>
      ) : (
        <EmptyState
          icon={<Icon icon={ChatBubbleLeftRightIcon} size="lg" color="secondary" />}
          title="先輩の声を、集めています。"
          description="よい意見も、改善してほしいことも。確認した内容から順次紹介します。"
        />
      )}
      <Text type="supporting" color="secondary">個人の感想であり、感じ方は人によって異なります。回答者が特定されないよう、内容を整理して掲載します。</Text>
    </VStack>
  );
}
