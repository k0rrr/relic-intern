import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { Button } from '@/components/ui/button';
import { findAreaAt } from '@/lib/constants';
import { surveyQuestion, wantSentence } from '@/lib/domain';
import type { Area, Survey, Want } from '@/types';
import { BaseMap } from './base-map';
import { createSurveyIcon, createWantIcon, type LatLng } from './pins';

interface DemandMapProps {
  area: Area;
  wants: Want[];
  surveys: Survey[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  draft: LatLng | null;
  onDraft: (point: LatLng | null) => void;
  /** 地図を押したときに開く作成画面 */
  createPath: string;
  createLabel: string;
}

export function DemandMap(props: DemandMapProps) {
  const { area, wants, surveys, selectedId, onSelect, draft, onDraft, createPath, createLabel } = props;
  const select = (id: string) => {
    onDraft(null);
    onSelect(id);
  };
  return (
    <BaseMap center={[area.lat, area.lng]}>
      <FollowArea area={area} />
      <ClickToDraft
        onPick={(point) => {
          onSelect(null);
          onDraft(point);
        }}
      />
      {wants.map((want) => (
        <WantMarker key={want.id} want={want} active={want.id === selectedId} onSelect={select} />
      ))}
      {surveys.map((survey) => (
        <SurveyMarker key={survey.id} survey={survey} active={survey.id === selectedId} onSelect={select} />
      ))}
      {draft && (
        <Popup position={[draft.lat, draft.lng]} closeButton={false} eventHandlers={{ remove: () => onDraft(null) }}>
          {findAreaAt(draft.lat, draft.lng) ? (
            <Button asChild size="sm" className="w-44 font-sans !text-primary-foreground">
              <Link to={`${createPath}?lat=${draft.lat.toFixed(5)}&lng=${draft.lng.toFixed(5)}`}>{createLabel}</Link>
            </Button>
          ) : (
            <p className="!m-0 w-44 font-sans text-sm">この場所はまだ対象エリアの外です。</p>
          )}
        </Popup>
      )}
    </BaseMap>
  );
}

interface MarkerProps {
  active: boolean;
  onSelect: (id: string) => void;
}

function WantMarker({ want, active, onSelect }: MarkerProps & { want: Want }) {
  const { category, support_count: count, status } = want;
  const icon = useMemo(
    () => createWantIcon({ category, count, realized: status === 'realized', active }),
    [category, count, status, active],
  );
  return (
    <Marker
      position={[want.lat, want.lng]}
      icon={icon}
      zIndexOffset={active ? 1000 : 0}
      title={wantSentence(want)}
      eventHandlers={{ click: () => onSelect(want.id) }}
    />
  );
}

function SurveyMarker({ survey, active, onSelect }: MarkerProps & { survey: Survey }) {
  const icon = useMemo(() => createSurveyIcon({ category: survey.category, active }), [survey.category, active]);
  return (
    <Marker
      position={[survey.lat, survey.lng]}
      icon={icon}
      zIndexOffset={active ? 1000 : 100}
      title={surveyQuestion(survey)}
      eventHandlers={{ click: () => onSelect(survey.id) }}
    />
  );
}

function FollowArea({ area }: { area: Area }) {
  const map = useMap();
  useEffect(() => {
    map.setView([area.lat, area.lng], 15);
  }, [map, area]);
  return null;
}

function ClickToDraft({ onPick }: { onPick: (point: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}
