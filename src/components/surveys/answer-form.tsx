import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { NO_REASONS, TIME_SLOTS, VISIT_OPTIONS } from '@/lib/constants';
import { priceOptions, surveyQuestion } from '@/lib/domain';
import { cn, formatYen } from '@/lib/utils';
import type { AnswerInput, NoReason, Survey, TimeSlot } from '@/types';

interface Draft {
  will_use?: boolean;
  max_price?: number;
  monthly_visits?: number;
  time_slot?: TimeSlot;
  no_reason?: NoReason;
}
type Step = 'use' | 'price' | 'visits' | 'time' | 'reason';
const STEPS_YES: Step[] = ['use', 'price', 'visits', 'time'];
const STEPS_NO: Step[] = ['use', 'reason'];

/** 1問ずつ押すだけで進む回答フォーム。最後の1問だけ、送る前に確認できるようボタンを挟む */
export function AnswerForm({ survey, submitting, onSubmit }: { survey: Survey; submitting: boolean; onSubmit: (input: AnswerInput) => void }) {
  const [draft, setDraft] = useState<Draft>({});
  const [index, setIndex] = useState(0);
  const steps = draft.will_use === false ? STEPS_NO : STEPS_YES;
  const step = steps[index];

  const next = (patch: Draft) => {
    setDraft((d) => ({ ...d, ...patch }));
    setIndex((i) => i + 1);
  };
  const input = toInput(draft);

  return (
    <section aria-labelledby="question">
      <div className="flex h-11 items-center gap-3">
        <Button variant="ghost" size="icon" aria-label="前の質問に戻る" disabled={index === 0 || submitting} onClick={() => setIndex(index - 1)} className={cn('-ml-3', index === 0 && 'invisible')}>
          <ArrowLeft />
        </Button>
        <div className="flex flex-1 gap-1.5" role="img" aria-label={`${steps.length}問中${index + 1}問目`}>
          {steps.map((s, i) => (
            <span key={s} className={cn('h-2 flex-1 rounded-full transition-colors', i <= index ? 'bg-survey' : 'bg-border')} />
          ))}
        </div>
        <span className="w-10 text-right text-xs font-bold">{index + 1}/{steps.length}</span>
      </div>

      <div aria-live="polite">
        <h1 id="question" className="mt-4 text-2xl font-black leading-snug">
          {step === 'use' && surveyQuestion(survey)}
          {step === 'price' && 'いくらまでなら払いますか？'}
          {step === 'visits' && '月に何回くらい行きますか？'}
          {step === 'time' && 'いちばん行きたい時間帯は？'}
          {step === 'reason' && 'いちばん近い理由はどれですか？'}
        </h1>
      </div>

      <div key={step} className="mt-6 animate-in fade-in-0 slide-in-from-right-4">
        {step === 'use' && (
          <Options
            className="grid-cols-1"
            big
            options={[{ value: true, label: '利用する！' }, { value: false, label: '利用しない' }]}
            value={draft.will_use}
            onPick={(will_use) => next({ will_use })}
          />
        )}
        {step === 'price' && (
          <Options
            options={priceOptions(survey.price).map((p) => ({ value: p, label: formatYen(p), sub: p === survey.price ? '予定の価格' : undefined }))}
            value={draft.max_price}
            onPick={(max_price) => next({ max_price })}
          />
        )}
        {step === 'visits' && <Options options={VISIT_OPTIONS} value={draft.monthly_visits} onPick={(monthly_visits) => next({ monthly_visits })} />}
        {step === 'time' && (
          <Options
            options={TIME_SLOTS.map((t) => ({ value: t.id, label: t.label, sub: t.range }))}
            value={draft.time_slot}
            onPick={(time_slot) => setDraft({ ...draft, time_slot })}
          />
        )}
        {step === 'reason' && (
          <Options
            className="grid-cols-1"
            options={NO_REASONS.map((r) => ({ value: r.id, label: r.label }))}
            value={draft.no_reason}
            onPick={(no_reason) => setDraft({ ...draft, no_reason })}
          />
        )}
      </div>

      {index === steps.length - 1 && (
        <Button size="lg" className="mt-6 h-14 w-full text-lg" disabled={!input || submitting} onClick={() => input && onSubmit(input)}>
          {submitting ? '送っています…' : '回答してクーポンをもらう'}
        </Button>
      )}
    </section>
  );
}

function toInput(d: Draft): AnswerInput | null {
  if (d.will_use === false) {
    return d.no_reason ? { will_use: false, max_price: null, monthly_visits: null, time_slot: null, no_reason: d.no_reason } : null;
  }
  return d.will_use && d.max_price && d.monthly_visits && d.time_slot
    ? { will_use: true, max_price: d.max_price, monthly_visits: d.monthly_visits, time_slot: d.time_slot, no_reason: null }
    : null;
}

interface OptionsProps<T> {
  options: { value: T; label: string; sub?: string }[];
  value: T | undefined;
  onPick: (value: T) => void;
  big?: boolean;
  className?: string;
}

function Options<T extends string | number | boolean>({ options, value, onPick, big, className }: OptionsProps<T>) {
  return (
    <div className={cn('grid grid-cols-2 gap-2.5', className)}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onPick(o.value)}
          className={cn(
            'flex min-h-14 flex-col items-center justify-center rounded-lg border-2 border-input bg-card px-3 py-2 font-bold transition-colors hover:border-survey aria-pressed:border-survey aria-pressed:bg-survey aria-pressed:text-white',
            big && 'min-h-20 text-xl font-black',
          )}
        >
          {o.label}
          {o.sub && <span className="text-xs font-medium opacity-80">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}
