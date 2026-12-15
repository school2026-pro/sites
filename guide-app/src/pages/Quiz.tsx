import {useEffect, useRef, useState} from 'react';
import {VStack, HStack, StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SelectableCardGroup} from '@astryxdesign/core/SelectableCardGroup';
import {SelectableCard} from '@astryxdesign/core/SelectableCard';
import {Icon} from '@astryxdesign/core/Icon';
import {ArrowLeftIcon, ArrowRightIcon, ArrowPathIcon, SparklesIcon} from '@heroicons/react/24/outline';
import {GUIDE_QUIZZES, scoreGuideQuiz} from '../data/quizzes.js';
import {SCHOOL_DATA} from '../data/school-data.js';
import {PageHeader} from '../components/PageHeader';
import {SaveButton} from '../components/SaveButton';
import {useDetail} from '../components/Detail';

type Type = 'clubs' | 'committees';
// 診断の途中経過は画面を移っても覚えておく（保存・送信はしない）
const memory: Record<Type, {step: number; answers: number[]; result: boolean}> = {
  clubs: {step: 0, answers: [], result: false},
  committees: {step: 0, answers: [], result: false},
};

export function QuizPage({type}: {type: Type}) {
  const quiz = GUIDE_QUIZZES[type];
  const [st, setSt] = useState(memory[type]);
  memory[type] = st;
  const {step, answers, result} = st;
  const club = type === 'clubs';
  const unit = club ? '部活' : '委員会';
  const total = quiz.questions.length;
  const detail = useDetail();
  const stageRef = useRef<HTMLElement | null>(null);
  const first = useRef(true);

  // 質問が変わったら見出しへ移動（読み上げにも伝わるように）
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const h = document.querySelector<HTMLElement>('#quiz-question');
    h?.focus({preventScroll: true});
    h?.scrollIntoView({block: 'center', behavior: 'auto'});
  }, [step, result]);

  let body;
  if (result) {
    const all = scoreGuideQuiz(type, answers, SCHOOL_DATA[type]);
    const cutoff = all.length ? all[Math.min(2, all.length - 1)].score : 0;
    const candidates = all.filter((x) => x.score >= cutoff); // 同点の候補も省略しない
    const list = candidates.map((c) => c.item);
    body = (
      <VStack gap={5}>
        <VStack gap={2}>
          <HStack gap={2} vAlign="center"><Icon icon={SparklesIcon} color="accent" /><Text type="label" color="accent" weight="semibold">診断の結果</Text></HStack>
          <Heading level={2} id="quiz-question" tabIndex={-1}>{candidates.length ? 'こんな活動も、気になるかも。' : 'まずは、一覧からのぞいてみよう。'}</Heading>
          <Text type="body" color="secondary">
            {candidates.length ? 'あなたが選んだ興味に重なる活動分野から、候補を紹介します。' : '興味がまだ決まっていなくても大丈夫。いろいろな活動を見比べてみよう。'}
          </Text>
        </VStack>
        {candidates.length > 0 && (
          <VStack gap={3}>
            {candidates.map(({item, reason}, i) => (
              <Card key={item.id} padding={4}>
                <HStack gap={4} vAlign="start">
                  <Text type="large" weight="bold" color="accent" hasTabularNumbers>{i + 1}</Text>
                  <StackItem size="fill">
                    <VStack gap={2}>
                      <HStack gap={2} vAlign="center" wrap="wrap">
                        <Heading level={3}>{item.name}</Heading>
                        <Badge variant={club ? item.category === '文化部' ? 'purple' : 'green' : 'orange'} label={item.category || '委員会'} />
                      </HStack>
                      <Text type="body" color="secondary">{reason}</Text>
                      <HStack gap={2} wrap="wrap">
                        <Button label="活動の紹介を見る" variant="ghost" size="sm" onClick={() => detail.open(list, i, type)} />
                        <SaveButton id={item.id} size="sm" />
                      </HStack>
                    </VStack>
                  </StackItem>
                </HStack>
              </Card>
            ))}
            <Text type="supporting" color="secondary">興味の重なりが多い候補を紹介しています。同じ重なり方の候補は一緒に表示します。</Text>
          </VStack>
        )}
        <HStack gap={2} wrap="wrap">
          <Button label={`すべての${unit}を見る`} variant="primary" href={`#${type}`} endContent={<ArrowRightIcon width={16} height={16} />} />
          <Button label="もう一度診断する" icon={<ArrowPathIcon width={16} height={16} />} onClick={() => setSt({step: 0, answers: [], result: false})} />
          <Button label="回答を見直す" variant="ghost" onClick={() => setSt({...st, step: 0, result: false})} />
        </HStack>
      </VStack>
    );
  } else {
    const question = quiz.questions[step];
    const selected = answers[step];
    body = (
      <VStack gap={5}>
        <VStack gap={2}>
          <HStack hAlign="between" vAlign="center">
            <Text type="label" color="accent" weight="semibold">質問 {step + 1}</Text>
            <Text type="supporting" color="secondary" hasTabularNumbers>{step + 1} / {total}</Text>
          </HStack>
          <ProgressBar label="診断の進み具合" isLabelHidden value={step + 1} max={total} />
        </VStack>
        <Heading level={2} id="quiz-question" tabIndex={-1}>{question.text}</Heading>
        <SelectableCardGroup
          label="いちばん近いものを、ひとつ選んでね。"
          orientation="vertical"
          value={selected === undefined ? null : String(selected)}
          onChange={(v: string) => {
            const next = [...answers];
            next[step] = Number(v);
            setSt({...st, answers: next});
          }}>
          {question.options.map((o, i) => (
            <SelectableCard key={i} value={String(i)} label={o.label} padding={3}>
              <Text type="body">{o.label}</Text>
            </SelectableCard>
          ))}
        </SelectableCardGroup>
        <HStack hAlign="between" vAlign="center">
          <Button label="ひとつ戻る" variant="ghost" icon={<ArrowLeftIcon width={16} height={16} />} isDisabled={step === 0}
            onClick={() => setSt({...st, step: step - 1})} />
          <Button
            label={step === total - 1 ? '結果を見る' : '次の質問へ'} variant="primary" size="lg"
            isDisabled={selected === undefined}
            endContent={<ArrowRightIcon width={16} height={16} />}
            onClick={() => setSt(step === total - 1 ? {...st, result: true} : {...st, step: step + 1})}
          />
        </HStack>
      </VStack>
    );
  }

  return (
    <VStack gap={6} className="frame frame-top frame-narrow">
      <PageHeader tone={club ? 'green' : 'orange'} sticker="🔮 5つの質問" back={{href: `#${type}`, label: `${club ? '部活動' : '委員会'}ガイドへ`}} eyebrow="5つの質問で探す" title={quiz.title} lead={quiz.intro} />
      <Card padding={6} elevation="low">
        <section ref={stageRef} aria-labelledby="quiz-question">{body}</section>
      </Card>
      <Text type="supporting" color="secondary">{quiz.caution}</Text>
    </VStack>
  );
}
