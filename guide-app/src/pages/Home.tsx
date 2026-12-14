import type {ComponentType, SVGProps} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Icon} from '@astryxdesign/core/Icon';
import {Kbd} from '@astryxdesign/core/Kbd';
import {Banner} from '@astryxdesign/core/Banner';
import {
  ArrowRightIcon, MagnifyingGlassIcon, BookOpenIcon, TrophyIcon, ClockIcon, MapIcon, BookmarkSquareIcon,
  ChatBubbleLeftRightIcon, SparklesIcon, ClipboardDocumentCheckIcon,
} from '@heroicons/react/24/outline';
import {SCHOOL_DATA} from '../data/school-data.js';
import {AXES, AXIS_KEYS} from '../lib/axes';
import {TodayCard} from '../components/TodayCard';
import {IconTile} from '../components/IconTile';
import {Sparkle, Squiggle, Loop, Dots, Arrow, Marker, Sticker, Note, Cloud, Smiley, Heart, Notes, Star, Spiral, Pencil, Crown, Bolt, Book} from '../components/Doodles';
import {Rough, PaperPlaneFlight} from '../components/Playful';
import {HeartIcon, ScaleIcon, FaceSmileIcon, LightBulbIcon, FireIcon} from '@heroicons/react/24/outline';

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

const SHORTCUTS: [HeroIcon, string, string, string, string][] = [
  [BookOpenIcon, '先生を知る', '図鑑・5つのランキング', '#teachers', 'purple'],
  [TrophyIcon, '居場所を見つける', '部活動・委員会・診断', '#clubs', 'green'],
  [ClockIcon, '時間割', 'まなびやナビ・曜日ごとの日課', '#day', 'teal'],
  [MapIcon, '校内マップ', 'まなびやナビ・新しい教室の場所', '#day/map', 'orange'],
];
const AXIS_LOOK: Record<string, [HeroIcon, string]> = {
  kindness: [HeartIcon, 'pink'], strictness: [ScaleIcon, 'blue'], humor: [FaceSmileIcon, 'yellow'],
  clarity: [LightBulbIcon, 'green'], passion: [FireIcon, 'orange'],
};


function Shortcut({icon, title, sub, href, tone}: {icon: HeroIcon; title: string; sub: string; href: string; tone: string}) {
  return (
    <span className="lift">
    <ClickableCard label={title} href={href} padding={4} height="100%">
      <HStack gap={3} vAlign="center">
        <IconTile icon={icon} tone={tone} />
        <StackItem size="fill">
          <VStack gap={0.5}>
            <Text type="body" weight="semibold">{title}</Text>
            <Text type="supporting" color="secondary">{sub}</Text>
          </VStack>
        </StackItem>
        <Icon icon={ArrowRightIcon} size="sm" color="secondary" />
      </HStack>
    </ClickableCard>
    </span>
  );
}

export function Home({onSearch}: {onSearch: () => void}) {
  const clubs = SCHOOL_DATA.clubs;
  const sports = clubs.filter((c) => c.category === '運動部').length;

  return (
    <VStack gap={10} className="frame frame-top plane-host">
      <PaperPlaneFlight />
      {/* はじめに */}
      <VStack gap={6} className="home-hero">
        <Sparkle className="d-a" speed={-0.08} />
        <Sparkle className="d-b" speed={0.12} />
        <Loop className="d-c" speed={-0.15} />
        <Arrow className="d-d" />
        <Dots className="d-e" speed={0.2} />
        <Cloud className="d-f" speed={-0.25} />
        <Smiley className="d-g" speed={0.1} />
        <Heart className="d-h" speed={-0.1} />
        <Notes className="d-i" speed={0.18} />
        <Star className="d-j" speed={-0.2} />
        <Pencil className="d-k" speed={0.06} />
        <VStack gap={3} maxWidth={760}>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Text type="label" color="accent" weight="semibold">岡山大学附属中学校　生徒の探究企画</Text>
            <Sticker tone="yellow" tilt={-5}>✏️ 生徒がつくる攻略ノート</Sticker>
          </HStack>
          <Heading level={1} type="display-1" textWrap="balance">知ると、学校はもっと<Marker>楽しい。</Marker></Heading>
          <Text type="large" color="secondary" textWrap="pretty">
            先生・部活・委員会・毎日の過ごし方。<Rough type="underline" tone="orange" delay={900}>先輩たちの声</Rough>から、学校生活の「知りたい」を見つけよう。
          </Text>
        </VStack>
        <button type="button" className="hero-search" onClick={onSearch}>
          <Icon icon={MagnifyingGlassIcon} color="secondary" />
          <Text type="body" color="secondary">部活・委員会・教室・ページを探す</Text>
          <span className="hide-narrow"><Kbd keys="/" /></span>
        </button>
        <Note className="n-search" tone="orange" arrow="left" tilt={-4}>ここから探せるよ！<br />「/」キーでもOK</Note>
      </VStack>

      {/* 今日の日課と目的別の入口 */}
      <Grid columns={{minWidth: 300, max: 2}} gap={4}>
        <span className="taped tape-left">
          <Note className="n-today" tone="teal" arrow="none" tilt={3}>いまが何時間目か、ひと目で</Note>
          <TodayCard />
        </span>
        <Grid columns={1} gap={3}>
          {SHORTCUTS.map(([icon, title, sub, href, tone]) => (
            <Shortcut key={href} icon={icon} title={title} sub={sub} href={href} tone={tone} />
          ))}
        </Grid>
      </Grid>

      {/* 先生 */}
      <VStack gap={4} className="sec">
        <Crown className="d-sec d-crown tone-purple" speed={-0.12} />
        <Note className="n-axes" tone="purple" arrow="down" tilt={-3}>5つのものさしで見てみよう</Note>
        <HStack gap={3} vAlign="end" hAlign="between" wrap="wrap">
          <VStack gap={1}>
            <Text type="label" color="accent" weight="semibold">先生図鑑・ランキング</Text>
            <Heading level={2}>あの先生の、知らなかった<Rough type="circle" tone="purple">一面</Rough>。</Heading>
            <Squiggle className="section-squiggle tone-purple tone-text" />
          </VStack>
          <Button label="先生図鑑をひらく" variant="ghost" href="#teachers" endContent={<ArrowRightIcon width={16} height={16} />} />
        </HStack>
        <Grid columns={{minWidth: 150, max: 5}} gap={3}>
          {AXIS_KEYS.map((k) => (
            <span className="lift" key={k}>
            <ClickableCard label={`${AXES[k][0]}ランキング`} href={`#teachers/rankings/${k}`} padding={4} height="100%" variant={AXIS_LOOK[k][1] as 'pink'}>
              <VStack gap={2}>
                <IconTile icon={AXIS_LOOK[k][0]} tone={AXIS_LOOK[k][1]} onColor />
                <Text type="body" weight="semibold">{AXES[k][0]}</Text>
                <Text type="supporting" color="secondary">{AXES[k][1]}</Text>
              </VStack>
            </ClickableCard>
            </span>
          ))}
        </Grid>
        <Banner
          status="info"
          title="アンケート集計準備中です"
          description="先生の紹介や生徒の声は、確認後に順次掲載します。架空の先生や票数は載せていません。"
          collapsible={false}
        />
      </VStack>

      {/* 部活・委員会 */}
      <VStack gap={4} className="sec">
        <Bolt className="d-sec d-bolt tone-green" speed={-0.15} />
        <Star className="d-sec d-star2 tone-orange" speed={0.1} />
        <Note className="n-quiz" tone="green" arrow="down" tilt={4}>診断は5問だけ！</Note>
        <VStack gap={1}>
          <Text type="label" color="accent" weight="semibold">部活動・委員会</Text>
          <Heading level={2}>あなたらしい<Rough type="underline" tone="green">場所</Rough>、<Marker>見つけよう。</Marker></Heading>
          <Squiggle className="section-squiggle tone-green tone-text" />
        </VStack>
        <Grid columns={{minWidth: 300, max: 2}} gap={4}>
          <Card padding={5} height="100%" variant="green">
            <VStack gap={4}>
              <HStack gap={3} vAlign="center">
                <IconTile icon={TrophyIcon} tone="green" big onColor />
                <VStack gap={0.5}>
                  <Heading level={3}>部活動ガイド</Heading>
                  <Text type="supporting" color="secondary">{clubs.length}の部活動（運動部{sports}・文化部{clubs.length - sports}）</Text>
                </VStack>
              </HStack>
              <Text type="body" color="secondary">活動の様子と先輩の声から探そう。5つの質問で候補がわかる診断もあります。</Text>
              <HStack gap={2} wrap="wrap">
                <Button label="部活診断" variant="primary" href="#clubs/quiz" icon={<SparklesIcon width={16} height={16} />} />
                <Button label="一覧で見る" href="#clubs" />
              </HStack>
            </VStack>
          </Card>
          <Card padding={5} height="100%" variant="orange">
            <VStack gap={4}>
              <HStack gap={3} vAlign="center">
                <IconTile icon={ClipboardDocumentCheckIcon} tone="orange" big onColor />
                <VStack gap={0.5}>
                  <Heading level={3}>委員会ガイド</Heading>
                  <Text type="supporting" color="secondary">{SCHOOL_DATA.committees.length}の委員会</Text>
                </VStack>
              </HStack>
              <Text type="body" color="secondary">生徒会執行部から選挙管理委員会まで。得意なことが活きる場所を。</Text>
              <HStack gap={2} wrap="wrap">
                <Button label="委員会診断" variant="primary" href="#committees/quiz" icon={<SparklesIcon width={16} height={16} />} />
                <Button label="一覧で見る" href="#committees" />
              </HStack>
            </VStack>
          </Card>
        </Grid>
      </VStack>

      {/* 本音とマイ手帳 */}
      <Grid columns={{minWidth: 300, max: 2}} gap={4} className="sec">
        <Spiral className="d-sec d-spiral tone-pink" speed={-0.1} />
        <Book className="d-sec d-book tone-blue" speed={0.12} />
        <span className="lift taped tape-pink tape-right">
        <ClickableCard label="学校生活の本音" href="#voices" padding={5} height="100%" variant="pink">
          <VStack gap={3}>
            <IconTile icon={ChatBubbleLeftRightIcon} tone="pink" big onColor />
            <Heading level={3}>この学校、<Rough type="circle" tone="pink">実際</Rough>どう？</Heading>
            <Text type="body" color="secondary">よかったことも、大変だったことも。先輩たちの本音と、新入生へのひとこと。</Text>
          </VStack>
        </ClickableCard>
        </span>
        <span className="lift taped tape-blue tape-left">
        <ClickableCard label="マイ手帳" href="notebook/" padding={5} height="100%" variant="blue">
          <VStack gap={3}>
            <IconTile icon={BookmarkSquareIcon} tone="blue" big onColor />
            <Heading level={3}>明日の準備まで、<Rough type="box" tone="blue">ひとつ</Rough>の手帳に。</Heading>
            <Text type="body" color="secondary">時間割・持ち物・予定・振り返り。ログインして、自分のペースで。</Text>
          </VStack>
        </ClickableCard>
        </span>
      </Grid>

      <HStack gap={2} vAlign="center" wrap="wrap">
        <Text type="body" color="secondary">生徒の声を、どう集めて伝えるか。</Text>
        <Button label="このサイトについて" variant="ghost" href="#about" endContent={<ArrowRightIcon width={16} height={16} />} />
      </HStack>
    </VStack>
  );
}
