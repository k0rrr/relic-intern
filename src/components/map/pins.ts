import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { Storefront } from '@/components/posts/storefront';
import type { CategoryId, PostKind } from '@/types';

/** 広域表示で、街ごとの投稿件数をまとめて示すマーカー */
export function createAreaIcon(name: string, count: number) {
  return L.divIcon({
    className: 'shop-pin',
    html: `<div class="flex h-[30px] items-center justify-center gap-1.5 whitespace-nowrap rounded-md border-2 border-foreground bg-primary text-sm font-black text-foreground shadow-md">${name}<span class="text-xs font-bold">${count}件</span></div>`,
    iconSize: [116, 30],
    iconAnchor: [58, 15],
  });
}

/** 店構えイラストをそのまま地図のピンにする。count を渡すと足元に賛同者数を出す */
export function createShopIcon(shop: { kind: PostKind; category: CategoryId; count?: number; active?: boolean }) {
  const size = shop.active ? 64 : 46;
  const picture = renderToStaticMarkup(
    createElement(Storefront, { kind: shop.kind, category: shop.category, supportCount: shop.count ?? 0, className: 'w-full' }),
  );
  const label =
    shop.count === undefined
      ? ''
      : `<span class="absolute left-1/2 top-full -mt-0.5 -translate-x-1/2 rounded-sm bg-foreground px-1.5 text-xs font-bold leading-5 text-background">${shop.count}</span>`;
  return L.divIcon({
    className: 'shop-pin',
    html: `<div class="relative drop-shadow-md" style="width:${size}px">${picture}${label}</div>`,
    iconSize: [size, size * 0.93],
    iconAnchor: [size / 2, size * 0.93],
  });
}
