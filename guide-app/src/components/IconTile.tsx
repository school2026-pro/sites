import type {ComponentType, SVGProps} from 'react';
import {Icon} from '@astryxdesign/core/Icon';

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

/** 色つきの台にのったアイコン */
export const IconTile = ({icon, tone, big, onColor}: {icon: HeroIcon; tone: string; big?: boolean; onColor?: boolean}) => (
  <span className={`icon-tile tone-${tone}${big ? ' is-big' : ''}${onColor ? ' on-color' : ''}`} aria-hidden="true">
    <Icon icon={icon} size={big ? 'lg' : 'md'} color="inherit" />
  </span>
);
