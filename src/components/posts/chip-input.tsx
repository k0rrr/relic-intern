import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Input } from '@/components/ui/input';

interface ChipInputProps {
  id: string;
  label: string;
  suggestions: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  maxLength: number;
  error?: string;
}

/** 候補を押して選ぶか、自分の言葉で書く入力欄 */
export function ChipInput({ id, label, suggestions, value, onChange, placeholder, maxLength, error }: ChipInputProps) {
  return (
    <div className="space-y-2.5">
      <ToggleGroup type="single" aria-label={`${label}の候補`} value={suggestions.includes(value) ? value : ''} onValueChange={(v) => v && onChange(v)}>
        {suggestions.map((s) => <ToggleGroupItem key={s} value={s}>{s}</ToggleGroupItem>)}
      </ToggleGroup>
      <Input
        id={id}
        aria-label={`${label}を自分で書く`}
        placeholder={placeholder}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">{error}</p>}
    </div>
  );
}
