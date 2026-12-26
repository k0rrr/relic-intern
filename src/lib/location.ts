import { AREAS, findAreaAt, getArea } from './constants';

/** 地図で押した地点、なければ指定エリアの中心から作成画面を始める */
export function initialLocation(params: URLSearchParams) {
  const lat = Number(params.get('lat'));
  const lng = Number(params.get('lng'));
  if (lat && lng && findAreaAt(lat, lng)) return { lat, lng };
  const area = getArea(params.get('area') ?? '') ?? AREAS[0];
  return { lat: area.lat, lng: area.lng };
}
