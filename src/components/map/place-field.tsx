import { AreaSelect } from '@/components/posts/filters';
import { findAreaAt, getArea } from '@/lib/constants';
import type { CategoryId } from '@/types';
import { LocationPicker } from './location-picker';
import type { LatLng } from './pins';

interface PlaceFieldProps {
  value: LatLng;
  onChange: (value: LatLng) => void;
  kind: 'want' | 'survey';
  category: CategoryId;
}

export function PlaceField({ value, onChange, kind, category }: PlaceFieldProps) {
  const area = findAreaAt(value.lat, value.lng);
  return (
    <div className="space-y-2.5">
      <AreaSelect
        value={area?.id}
        className="sm:w-64"
        onChange={(id) => {
          const next = getArea(id);
          if (next) onChange({ lat: next.lat, lng: next.lng });
        }}
      />
      <div className="h-52 overflow-hidden rounded-lg border sm:h-72">
        <LocationPicker value={value} onChange={onChange} kind={kind} category={category} />
      </div>
      {area ? (
        <p className="text-xs text-muted-foreground">地図を押すか、ピンを動かして場所を決めてください。</p>
      ) : (
        <p role="alert" className="text-sm font-medium text-destructive">対象エリアの外です。エリアを選び直してください。</p>
      )}
    </div>
  );
}
