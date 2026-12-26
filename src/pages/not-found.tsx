import { Link } from 'react-router-dom';
import { Storefront } from '@/components/posts/storefront';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/hooks/use-page-title';

export default function NotFoundPage() {
  usePageTitle('ページが見つかりません');
  return (
    <div className="container flex flex-col items-center gap-5 py-20 text-center">
      <Storefront kind="want" category="service" supportCount={0} className="w-36" />
      <h1 className="text-2xl font-black">このページは、まだありません</h1>
      <p className="text-sm text-muted-foreground">URLが間違っているか、投稿が削除された可能性があります。</p>
      <Button asChild>
        <Link to="/map">地図で探す</Link>
      </Button>
    </div>
  );
}
