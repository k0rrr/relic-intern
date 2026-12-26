import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { postSentence } from '@/components/posts/post-bits';
import { AREAS, findAreaAt } from '@/lib/constants';
import type { Area, Post } from '@/types';
import { BaseMap } from './base-map';
import { createAreaIcon, createShopIcon } from './pins';

export interface LatLng {
  lat: number;
  lng: number;
}

/** これより引いた縮尺では、店のピンの代わりに街ごとの件数を出す */
const SHOP_ZOOM = 13;

interface DemandMapProps {
  posts: Post[];
  /** 未指定なら全エリアを映す */
  area?: Area;
  onAreaSelect: (areaId: string) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  draft: LatLng | null;
  onDraft: (point: LatLng | null) => void;
}

export function DemandMap({ posts, area, onAreaSelect, selectedId, onSelect, draft, onDraft }: DemandMapProps) {
  const [zoom, setZoom] = useState(area ? 15 : 11);
  const showShops = zoom >= SHOP_ZOOM;
  const start = area ?? AREAS[0];

  return (
    <BaseMap center={[start.lat, start.lng]} zoom={zoom}>
      <FitArea area={area} />
      <WatchZoom onZoom={setZoom} />
      <ClickToDraft
        enabled={showShops}
        onPick={(point) => {
          onSelect(null);
          onDraft(point);
        }}
      />
      {!showShops && AREAS.map((a) => <AreaMarker key={a.id} area={a} count={posts.filter((p) => p.area_id === a.id).length} onSelect={onAreaSelect} />)}
      {showShops && posts.map((post) => (
        <PostMarker
          key={post.id}
          post={post}
          active={post.id === selectedId}
          onClick={() => {
            onDraft(null);
            onSelect(post.id);
          }}
        />
      ))}
      {draft && (
        <Popup position={[draft.lat, draft.lng]} closeButton={false} eventHandlers={{ remove: () => onDraft(null) }}>
          {findAreaAt(draft.lat, draft.lng) ? (
            <div className="w-44 space-y-2 font-sans">
              <p className="!m-0 text-sm font-bold">ここに欲しいものは？</p>
              <Button asChild size="sm" className="w-full !text-primary-foreground">
                <Link to={`/posts/new?lat=${draft.lat.toFixed(5)}&lng=${draft.lng.toFixed(5)}`}>この場所で投稿する</Link>
              </Button>
            </div>
          ) : (
            <p className="!m-0 w-44 font-sans text-sm">この場所はまだ対象エリアの外です。</p>
          )}
        </Popup>
      )}
    </BaseMap>
  );
}

function PostMarker({ post, active, onClick }: { post: Post; active: boolean; onClick: () => void }) {
  const icon = useMemo(
    () => createShopIcon({ kind: post.kind, category: post.category, count: post.support_count, active }),
    [post.kind, post.category, post.support_count, active],
  );
  return (
    <Marker
      position={[post.lat, post.lng]}
      icon={icon}
      zIndexOffset={active ? 1000 : 0}
      title={postSentence(post)}
      eventHandlers={{ click: onClick }}
    />
  );
}

function AreaMarker({ area, count, onSelect }: { area: Area; count: number; onSelect: (areaId: string) => void }) {
  const map = useMap();
  const icon = useMemo(() => createAreaIcon(area.name, count), [area.name, count]);
  return (
    <Marker
      position={[area.lat, area.lng]}
      icon={icon}
      title={`${area.name}の投稿${count}件を見る`}
      eventHandlers={{
        click: () => {
          // すでにこのエリアで絞り込み済みでも寄れるよう、地図も直接動かす
          map.setView([area.lat, area.lng], 15);
          onSelect(area.id);
        },
      }}
    />
  );
}

function FitArea({ area }: { area?: Area }) {
  const map = useMap();
  useEffect(() => {
    if (area) map.setView([area.lat, area.lng], 15);
    else map.fitBounds(AREAS.map((a) => [a.lat, a.lng]), { padding: [70, 60], maxZoom: SHOP_ZOOM - 1 });
  }, [map, area]);
  return null;
}

function WatchZoom({ onZoom }: { onZoom: (zoom: number) => void }) {
  const map = useMapEvents({ zoomend: () => onZoom(map.getZoom()) });
  return null;
}

function ClickToDraft({ enabled, onPick }: { enabled: boolean; onPick: (point: LatLng) => void }) {
  useMapEvents({ click: (e) => enabled && onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}
