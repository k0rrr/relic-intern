import type { ReactNode } from 'react';
import { MapContainer, TileLayer, ZoomControl } from 'react-leaflet';
import { cn } from '@/lib/utils';

interface BaseMapProps {
  center: [number, number];
  zoom?: number;
  className?: string;
  children?: ReactNode;
}

/**
 * 背景地図は国土地理院の淡色地図（APIキー不要・出典表示が必要）。
 * crossOrigin は、Bolt のプレビューのように外部画像へ CORS を求める環境で必要。
 */
export function BaseMap({ center, zoom = 15, className, children }: BaseMapProps) {
  return (
    <MapContainer center={center} zoom={zoom} minZoom={10} maxZoom={18} zoomControl={false} className={cn('isolate size-full', className)}>
      <TileLayer
        url="https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png"
        attribution='<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noreferrer">地理院タイル</a>'
        maxNativeZoom={18}
        crossOrigin="anonymous"
      />
      <ZoomControl position="topright" zoomInTitle="拡大" zoomOutTitle="縮小" />
      {children}
    </MapContainer>
  );
}
