import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Check, Hand } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAuth } from '@/contexts/auth-context';
import { useCancelResponse, useMyResponse, useSaveResponse } from '@/hooks/use-posts';
import { FREQUENCIES, PRICE_BANDS, SUPPORT_LABEL, TIME_SLOTS } from '@/lib/constants';
import type { Frequency, Post, PriceBand, ResponseInput, TimeSlot } from '@/types';

const EMPTY: ResponseInput = { price_band: null, frequency: null, time_slots: [], comment: '' };

/** 押した時点で賛同を記録し、価格や頻度は任意の追加質問として続けて聞く */
export function SupportButton({ post, className }: { post: Post; className?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: response, isLoading } = useMyResponse(post.id);
  const save = useSaveResponse(post.id);
  const [open, setOpen] = useState(false);
  const [justSupported, setJustSupported] = useState(false);
  const supported = !!user && !!response;

  const handleClick = async () => {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    if (!supported) {
      try {
        await save.mutateAsync(EMPTY);
      } catch {
        toast.error('賛同を記録できませんでした。もう一度お試しください。');
        return;
      }
    }
    setJustSupported(!supported);
    setOpen(true);
  };

  return (
    <>
      <Button
        size="lg"
        variant={supported ? 'outline' : 'default'}
        className={className}
        disabled={save.isPending || isLoading}
        onClick={handleClick}
      >
        {supported ? <Check /> : <Hand />}
        {supported ? '賛同済み（回答を編集）' : SUPPORT_LABEL[post.kind]}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <ResponseForm post={post} isNew={justSupported} initial={response ?? EMPTY} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

interface ResponseFormProps {
  post: Post;
  isNew: boolean;
  initial: ResponseInput;
  onClose: () => void;
}

function ResponseForm({ post, isNew, initial, onClose }: ResponseFormProps) {
  const [form, setForm] = useState<ResponseInput>({
    price_band: initial.price_band,
    frequency: initial.frequency,
    time_slots: initial.time_slots,
    comment: initial.comment,
  });
  const save = useSaveResponse(post.id);
  const cancel = useCancelResponse(post.id);
  const busy = save.isPending || cancel.isPending;

  const handleSave = () =>
    save.mutate(
      { ...form, comment: form.comment.trim() },
      {
        onSuccess: () => {
          toast('回答を保存しました');
          onClose();
        },
        onError: () => toast.error('回答を保存できませんでした。もう一度お試しください。'),
      },
    );
  const handleCancel = () =>
    cancel.mutate(undefined, {
      onSuccess: () => {
        toast('賛同を取り消しました');
        onClose();
      },
      onError: () => toast.error('取り消せませんでした。もう一度お試しください。'),
    });

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isNew ? '賛同しました。もう少し教えてください' : '回答を編集'}</DialogTitle>
        <DialogDescription>
          「{post.title}」ができたら、どう使いますか？ すべて任意です。ひとこと以外は、集計した数字だけを事業者に見せます。
        </DialogDescription>
      </DialogHeader>

      <Question label="1回あたり、いくらまで払えますか？">
        <ToggleGroup
          type="single"
          aria-label="1回あたりの価格"
          value={form.price_band ?? ''}
          onValueChange={(v) => setForm({ ...form, price_band: (v || null) as PriceBand | null })}
        >
          {PRICE_BANDS.map((o) => (
            <ToggleGroupItem key={o.id} value={o.id}>
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Question>

      <Question label="どのくらい使いそうですか？">
        <ToggleGroup
          type="single"
          aria-label="利用頻度"
          value={form.frequency ?? ''}
          onValueChange={(v) => setForm({ ...form, frequency: (v || null) as Frequency | null })}
        >
          {FREQUENCIES.map((o) => (
            <ToggleGroupItem key={o.id} value={o.id}>
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Question>

      <Question label="使いたい時間帯は？（複数選べます）">
        <ToggleGroup
          type="multiple"
          aria-label="時間帯"
          value={form.time_slots}
          onValueChange={(v) => setForm({ ...form, time_slots: v as TimeSlot[] })}
        >
          {TIME_SLOTS.map((o) => (
            <ToggleGroupItem key={o.id} value={o.id} title={o.range}>
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Question>

      <div className="space-y-2">
        <Label htmlFor="response-comment">ひとこと（公開されます）</Label>
        <Textarea
          id="response-comment"
          maxLength={140}
          placeholder="例：授業の前に寄れる時間に開いていたらうれしい"
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
        />
      </div>

      <DialogFooter className="sm:justify-between">
        <Button variant="ghost" onClick={handleCancel} disabled={busy}>
          賛同を取り消す
        </Button>
        <Button onClick={handleSave} disabled={busy}>
          回答を保存
        </Button>
      </DialogFooter>
    </>
  );
}

function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold">{label}</p>
      {children}
    </div>
  );
}
