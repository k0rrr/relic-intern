import { useEffect } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title}｜HOSHII` : 'HOSHII｜出店前に、街の「行く！」を確かめる';
  }, [title]);
}
