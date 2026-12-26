import { useEffect } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title}｜HOSHII` : 'HOSHII｜地域の「欲しい」を、お店に。';
  }, [title]);
}
