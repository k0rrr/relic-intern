import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { Storefront } from '@/components/posts/storefront';
import { SurveyMark } from '@/components/surveys/survey-mark';
import type { CategoryId } from '@/types';

export interface LatLng {
  lat: number;
  lng: number;
}

/** 「欲しい」のピン = 四角い店構え。count を渡すと足元に賛同者数を出す */
export function createWantIcon(want: { category: CategoryId; count?: number; realized?: boolean; active?: boolean }) {
  const size = want.active ? 62 : 46;
  return toIcon(
    createElement(Storefront, { category: want.category, supportCount: want.count ?? 0, realized: want.realized, className: 'w-full' }),
    size,
    size * 0.93,
    want.count,
  );
}

/** 調査のピン = 丸い吹き出し */
export function createSurveyIcon(survey: { category: CategoryId; active?: boolean }) {
  const size = survey.active ? 60 : 46;
  return toIcon(createElement(SurveyMark, { category: survey.category, className: 'w-full' }), size, size * 1.12);
}

function toIcon(picture: ReactElement, width: number, height: number, count?: number) {
  const label =
    count === undefined
      ? ''
      : `<span class="absolute left-1/2 top-full -mt-0.5 -translate-x-1/2 rounded-sm bg-foreground px-1.5 text-xs font-bold leading-5 text-background">${count}</span>`;
  return L.divIcon({
    className: 'shop-pin',
    html: `<div class="relative drop-shadow-md" style="width:${width}px">${renderToStaticMarkup(picture)}${label}</div>`,
    iconSize: [width, height],
    iconAnchor: [width / 2, height],
  });
}
