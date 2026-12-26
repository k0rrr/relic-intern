import { useEffect } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title}｜HOSHII` : 'HOSHII｜「あったらいいのに」を、お店にしよう';
  }, [title]);
}
