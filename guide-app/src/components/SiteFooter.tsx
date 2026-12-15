import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Divider} from '@astryxdesign/core/Divider';
import {Section} from '@astryxdesign/core/Section';
import type {CSSProperties} from 'react';
import {Wave, Sparkle, Pencil, Star, Heart, Book, PaperPlane, Smiley, Note} from './Doodles';

const PARADE = [[Pencil, 'orange'], [Book, 'blue'], [Star, 'yellow'], [Heart, 'pink'], [PaperPlane, 'teal'], [Smiley, 'green']] as const;

const GROUPS: [string, [string, string][]][] = [
  ['知る', [['先生図鑑・ランキング', '#teachers'], ['学校生活の本音', '#voices'], ['まなびやナビ（時間割）', '#day'], ['まなびやナビ（校内マップ）', '#day/map']]],
  ['探す', [['部活動ガイド', '#clubs'], ['部活診断', '#clubs/quiz'], ['委員会ガイド', '#committees'], ['気になるリスト', '#saved']]],
  ['使う', [['マイ手帳', 'notebook/'], ['このサイトについて', '#about']]],
];

export function SiteFooter() {
  return (
    <>
    <Wave className="footer-wave" />
    <Section variant="muted" padding={6}>
      <VStack gap={6} className="frame">
        <Grid columns={{minWidth: 180}} gap={6}>
          <VStack gap={2}>
            <Text type="body" weight="semibold">スクールライフ完全攻略 <Sparkle className="inline-sparkle" /></Text>
            <Text type="supporting" color="secondary">知ると、学校はもっと楽しい。</Text>
          </VStack>
          {GROUPS.map(([title, links]) => (
            <VStack key={title} gap={2}>
              <Text type="label" color="secondary">{title}</Text>
              {links.map(([label, href]) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </VStack>
          ))}
        </Grid>
        <HStack gap={4} vAlign="end" wrap="wrap" className="footer-play">
          <span className="parade" data-reveal="" aria-hidden="true">
            {PARADE.map(([D, tone], i) => (
              <span key={i} className={`tone-${tone}`} style={{'--i': i} as CSSProperties}><D /></span>
            ))}
          </span>
          <Note className="keep n-bye" tone="purple" arrow="none" tilt={-3}>さいごまで見てくれて、ありがとう！</Note>
        </HStack>
        <Divider />
        <HStack gap={2} wrap="wrap" hAlign="between">
          <Text type="supporting" color="secondary">岡山大学附属中学校の生徒による探究企画です。学校公式サイトではありません。</Text>
        </HStack>
      </VStack>
    </Section>
    </>
  );
}
