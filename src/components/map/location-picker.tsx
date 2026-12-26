import { useEffect, useMemo } from 'react';
import { Marker, useMap, useMapEvents } from 'react-leaflet';
import type { CategoryId, PostKind } from '@/types';
import { BaseMap } from './base-map';
import type { LatLng } from './demand-map';
import { createShopIcon } from './pins';

interface LocationPickerProps {
  value: LatLng;
  onChange: (value: LatLng) => void;
  kind: PostKind;
  category: CategoryId;
}

export function LocationPicker({ value, onChange, kind, category }: LocationPickerProps) {
  const icon = useMemo(() => createShopIcon({ kind, category, active: true }), [kind, category]);
  return (
    <BaseMap center={[value.lat, value.lng]} zoom={16}>
      <FollowPin {...value} />
      <ClickToMove onChange={onChange} />
      <Marker
        position={[value.lat, value.lng]}
        icon={icon}
        draggable
        title="投稿する場所"
        eventHandlers={{
          dragend: (e) => {
            const { lat, lng } = e.target.getLatLng();
            onChange({ lat, lng });
          },
        }}
      />
    </BaseMap>
  );
}

function ClickToMove({ onChange }: { onChange: (value: LatLng) => void }) {
  useMapEvents({ click: (e) => onChange({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/** エリアを切り替えて画面外へ移ったときだけ地図を追従させる */
function FollowPin({ lat, lng }: LatLng) {
  const map = useMap();
  useEffect(() => {
    if (!map.getBounds().contains([lat, lng])) map.setView([lat, lng]);
  }, [map, lat, lng]);
  return null;
}
