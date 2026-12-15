import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {Icon} from '@astryxdesign/core/Icon';
import {CalendarDaysIcon, PencilSquareIcon, ArrowTrendingUpIcon, ArrowRightIcon} from '@heroicons/react/24/outline';
import {PageHeader} from '../components/PageHeader';

const STEPS = [
  [CalendarDaysIcon, '予定を、見渡す。', '月・週カレンダー、予定とタスクの管理、完了チェック、時刻の重複確認。'],
  [PencilSquareIcon, '一日を、振り返る。', 'できたこと・つまずき・気づき・次の一歩。登録したタスクの実績も見比べられます。'],
  [ArrowTrendingUpIcon, '明日の行動へ、つなげる。', '時間割と持ち物を確認し、振り返りから翌日のタスクを作成できます。'],
] as const;

/** 旧リンク #planner 用の、マイ手帳の案内 */
export function PlannerIntro() {
  return (
    <VStack gap={6} className="frame frame-top">
      <PageHeader tone="blue" sticker="📓 マイ手帳" back={{href: '#home', label: 'ホームへ'}} eyebrow="ログインして使う" title="今日を整える。明日につなげる。" lead="時間割も持ち物も、予定も振り返りも、自分だけの手帳に。" />
      <Card padding={6} elevation="low">
        <VStack gap={4}>
          <Heading level={2}>学校生活を、自分のペースで。</Heading>
          <Text type="body" color="secondary">メールアドレスとパスワードで登録すると、予定と振り返りをアカウントごとに保存できます。スマホでもパソコンでも、同じ記録を続けられます。</Text>
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Button label="マイ手帳を開く・ログイン" variant="primary" size="lg" href="notebook/" endContent={<ArrowRightIcon width={16} height={16} />} />
            <Text type="supporting" color="secondary">ログイン前に、保存せず操作を試すこともできます。</Text>
          </HStack>
        </VStack>
      </Card>
      <Grid columns={{minWidth: 240}} gap={3}>
        {STEPS.map(([icon, title, text]) => (
          <Card key={title} padding={5} height="100%">
            <VStack gap={3}>
              <NavIcon icon={<Icon icon={icon} />} />
              <Heading level={3}>{title}</Heading>
              <Text type="body" color="secondary">{text}</Text>
            </VStack>
          </Card>
        ))}
      </Grid>
      <Text type="supporting" color="secondary">学校案内はこれまでどおりログイン不要です。マイ手帳は認証と個人別保存に対応した専用ページで開きます。</Text>
    </VStack>
  );
}
