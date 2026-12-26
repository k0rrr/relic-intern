import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RealizedDialog } from '@/components/coupons/realized-dialog';
import { Storefront } from '@/components/posts/storefront';
import { useMarkRead, useMyNotifications, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { wantSentence } from '@/lib/domain';
import { cn, formatRelativeDate } from '@/lib/utils';
import type { Notification } from '@/types';

const MESSAGE: Record<Notification['status'], string> = {
  surveying: '出店の調査が始まりました',
  decided: '出店が決まりました！',
  realized: 'お店になりました！',
};

export default function NotificationsPage() {
  usePageTitle('お知らせ');
  const navigate = useNavigate();
  const { data: notifications = [], isPending } = useMyNotifications();
  const { data: wants = [] } = useWants({});
  const markRead = useMarkRead();
  const [celebrating, setCelebrating] = useState<Notification | null>(null);

  const open = (n: Notification) => {
    if (n.status === 'realized') return setCelebrating(n);
    if (!n.read_at) markRead.mutate([n.id]);
    navigate(`/posts/${n.want_id}`);
  };

  return (
    <div className="container max-w-2xl pt-8">
      <h1 className="text-2xl font-black">お知らせ</h1>
      {!isPending && notifications.length === 0 && (
        <p className="mt-5 rounded-lg border border-dashed border-input px-4 py-10 text-center text-sm text-muted-foreground">
          まだお知らせはありません。投稿や「需要あり！」を付けた「欲しい」が動くと、ここに届きます。
        </p>
      )}
      {notifications.length > 0 && (
        <ul className="mt-5 divide-y overflow-hidden rounded-lg border bg-card">
          {notifications.map((n) => {
            const want = wants.find((w) => w.id === n.want_id);
            return (
              <li key={n.id}>
                <button type="button" onClick={() => open(n)} className={cn('flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-secondary/60 focus-visible:ring-inset', !n.read_at && 'bg-accent')}>
                  {want && <Storefront category={want.category} supportCount={want.support_count} realized={n.status === 'realized'} className="w-12 shrink-0" />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-black">{MESSAGE[n.status]}</span>
                    {want && <span className="block text-sm">「{wantSentence(want)}」</span>}
                    <span className="block text-xs text-muted-foreground">{formatRelativeDate(n.created_at)}{n.coupon_id && '　クーポンあり'}</span>
                  </span>
                  {!n.read_at && <span className="size-2.5 shrink-0 rounded-full bg-want" role="img" aria-label="未読" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {celebrating && <RealizedDialog notification={celebrating} onClose={() => setCelebrating(null)} />}
    </div>
  );
}
