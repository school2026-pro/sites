import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {List} from '@astryxdesign/core/List';
import {Item} from '@astryxdesign/core/Item';
import {Divider} from '@astryxdesign/core/Divider';
import {SCHOOL_DATA} from '../data/school-data.js';
import {PageHeader} from '../components/PageHeader';

const SECTIONS: [string, string, string[]][] = [
  ['project', '生徒による探究企画です。', [
    'スクールライフ完全攻略は、岡山大学附属中学校の生徒による企画です。学校公式サイトではありません。入学前の不安を減らし、在校生がいつもの学校をもっと楽しめるよう、生徒アンケートから情報をまとめます。',
  ]],
  ['status', 'いまは、集計準備中。', [
    '先生の紹介・ランキング・学校生活の本音は、アンケート集計後に掲載します。架空の先生や票数、口コミは載せていません。部活・委員会は名称のみ掲載しており、活動内容や雰囲気を順次追加します。',
  ]],
  ['ranking', '先生ランキングの考え方', [
    '項目は「優しさ・厳しさ・面白さ・わかりやすさ・熱血度」の5つ。各項目につき授業を受けた先生を最大3人、順不同で挙げる方式を想定しています。表記ゆれを整理し、同じ回答内で同じ先生を複数回書いても1票として集計します。無回答や「なし」は含めず、同票は同順位です。',
    '票数は担当する生徒数などにも影響されます。先生の能力そのものを示す点数ではなく、総合順位や5段階評価には換算しません。結果の掲載時には、回答数・集計期間・集計条件も併記します。',
  ]],
  ['quiz', '診断と検索について', [
    '5つの質問から、興味のある活動分野と重なる候補を紹介します。部活は競技・活動の種類、委員会は名称と一般的な活動分野をもとにした仕組みです。学校での実際の雰囲気・活動量を判定するものではありません。詳しい活動内容や条件は、紹介や見学を通して確かめてください。',
    '診断の回答とサイト内検索の言葉は画面内でのみ使用し、サーバーに送信・保存しません。適性を断定したり、一致率を表示したりする仕組みではありません。',
  ]],
  ['voices', '本音を、大切に扱います。', [
    '名前・クラスを聞かず、学年のみを尋ねるアンケートを想定しています。掲載する自由記述は、掲載意向を確認したうえで個人が特定されないよう整理します。批判的な意見も、具体的な課題や改善案が伝わる形で扱います。',
    '先生や学校と掲載内容・公開範囲を確認してから、実際の結果を掲載する方針です。回答が少ない項目は掲載を見合わせる場合があります。',
  ]],
  ['access', '公開範囲について', [
    'ログインなしで閲覧できます。リンクは他の人にも転送できます。検索エンジンへの掲載を控える設定は入れていますが、第三者の閲覧や転載を防ぐ機能ではありません。',
  ]],
];

export function About() {
  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader tone="blue" sticker="🧪 探究企画" eyebrow="企画と掲載の方針" title="生徒の声で、学校を知る。" lead="新入生にも、在校生にも。学校生活の新しい一面が見つかるガイドを目指しています。" />
      <HStack gap={8} vAlign="start" wrap="wrap">
        <VStack gap={2} width={260} className="about-toc">
          <Text type="label" color="secondary">目次</Text>
          <List density="compact">
            {SECTIONS.map(([id, title]) => (
              <Item
                key={id} label={title}
                onClick={() => document.getElementById(`about-${id}`)?.scrollIntoView({behavior: 'smooth', block: 'start'})}
              />
            ))}
          </List>
        </VStack>
        <StackItem size="fill">
          <Card padding={6}>
            <VStack gap={6} maxWidth={720}>
              {SECTIONS.map(([id, title, paras], i) => (
                <VStack key={id} gap={3} id={`about-${id}`} className="anchor">
                  {i > 0 && <Divider />}
                  <Heading level={2}>{title}</Heading>
                  {paras.map((p, j) => <Text key={j} type="body" as="p" display="block">{p}</Text>)}
                </VStack>
              ))}
              <Text type="supporting" color="secondary">最終データ更新：{SCHOOL_DATA.updatedAt || '集計準備中'}</Text>
            </VStack>
          </Card>
        </StackItem>
      </HStack>
    </VStack>
  );
}
