import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="HOSHII トップへ">
      <img src="/favicon.svg" alt="" className="size-8" />
      <span className="font-sign text-xl leading-none tracking-wide">HOSHII</span>
      <span className="hidden rounded-sm border border-foreground px-1.5 text-xs font-bold leading-5 sm:block">いわき</span>
    </Link>
  );
}
