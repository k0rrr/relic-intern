import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Hand, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAuth } from '@/contexts/auth-context';
import { useMySupports, useSupportWant } from '@/hooks/use-data';
import { WANT_PRICES } from '@/lib/constants';
import { priceOptions, wantSentence } from '@/lib/domain';
import { formatYen } from '@/lib/utils';
import type { Want } from '@/types';

export function SupportButton({ want }: { want: Want }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: supports = [] } = useMySupports();
  const support = useSupportWant(want.id);
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState('');
  const mine = supports.find((s) => s.want_id === want.id);

  if (want.status === 'realized') return null;
  if (user?.id === want.author_id) return <p className="rounded-lg bg-secondary px-4 py-3 text-center text-sm font-bold">あなたの投稿です</p>;
  if (user?.role === 'business') return null;
  if (mine) {
    return (
      <p className="flex items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-3 text-sm font-bold">
        <Check className="size-4" />
        需要あり！（{formatYen(mine.desired_price)}まで）
      </p>
    );
  }

  const submit = () =>
    support.mutate(Number(price), {
      onSuccess: () => {
        setOpen(false);
        toast('チケットを1枚もらいました');
      },
      onError: (e) => toast.error(e.message),
    });

  return (
    <>
      <Button
        size="lg"
        className="h-14 w-full text-lg"
        onClick={() => (user ? setOpen(true) : navigate(`/login?next=${encodeURIComponent(location.pathname)}`))}
      >
        <Hand className="!size-5" />
        需要あり！
      </Button>
      <p className="flex items-center justify-center gap-1 text-xs"><Ticket className="size-4" />チケットが1枚もらえます</p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>いくらなら行きたいですか？</DialogTitle>
            <DialogDescription>「{wantSentence(want)}」に、希望価格を付けて送ります。あとから変更はできません。</DialogDescription>
          </DialogHeader>
          <ToggleGroup type="single" aria-label="希望価格" className="grid grid-cols-3" value={price} onValueChange={(v) => v && setPrice(v)}>
            {(want.desired_price ? priceOptions(want.desired_price) : WANT_PRICES).map((p) => (
              <ToggleGroupItem key={p} value={String(p)} className="h-12 text-base font-bold">{formatYen(p)}</ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button size="lg" disabled={!price || support.isPending} onClick={submit}>需要あり！を送る</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
