import type {ReactNode} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {ArrowLeftIcon} from '@heroicons/react/24/outline';
import {Sparkle, Squiggle, Loop, Dots, Sticker} from './Doodles';

export type Tone = 'blue' | 'green' | 'orange' | 'purple' | 'pink' | 'teal' | 'yellow' | 'cyan' | 'red';

/** 各ページの見出し。ページごとの色の帯に、手描き風の落書きを散らす */
export function PageHeader({eyebrow, title, lead, back, actions, tone = 'blue', sticker}: {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  back?: {href: string; label: string};
  actions?: ReactNode;
  tone?: Tone;
  sticker?: string;
}) {
  return (
    <VStack gap={3}>
      {back && (
        <HStack>
          <Button label={back.label} variant="ghost" size="sm" href={back.href} icon={<ArrowLeftIcon width={16} height={16} />} />
        </HStack>
      )}
      <Card variant={tone} padding={6} className={`page-hero tone-${tone}`}>
        <Sparkle className="d-sparkle" />
        <Loop className="d-loop" />
        <Dots className="d-dots" />
        <HStack gap={4} vAlign="end" wrap="wrap" hAlign="between">
          <VStack gap={2} maxWidth={720}>
            {(eyebrow || sticker) && (
              <HStack gap={2} vAlign="center" wrap="wrap">
                {eyebrow && <Text type="label" weight="semibold" className="tone-text">{eyebrow}</Text>}
                {sticker && <Sticker tone="yellow" tilt={-3}>{sticker}</Sticker>}
              </HStack>
            )}
            <Heading level={1} textWrap="balance">{title}</Heading>
            <Squiggle className="d-under tone-text" />
            {lead && <Text type="large" color="secondary" textWrap="pretty">{lead}</Text>}
          </VStack>
          {actions && <HStack gap={2} wrap="wrap">{actions}</HStack>}
        </HStack>
      </Card>
    </VStack>
  );
}
