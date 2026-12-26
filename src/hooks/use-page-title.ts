import { useEffect } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title}｜HOSHII いわき` : 'HOSHII いわき｜「あったらいいのに」を、お店にしよう';
  }, [title]);
}
