import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AREAS, CATEGORIES } from '@/lib/constants';
import type { CategoryId } from '@/types';

const ALL = 'all';

interface FilterSelectProps<T extends string> {
  value: T | undefined;
  onChange: (value: T | undefined) => void;
  className?: string;
}

export function AreaSelect({ value, onChange, className }: FilterSelectProps<string>) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : v)}>
      <SelectTrigger aria-label="エリア" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>すべてのエリア</SelectItem>
        {AREAS.map((a) => (
          <SelectItem key={a.id} value={a.id}>
            {a.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function CategorySelect({ value, onChange, className }: FilterSelectProps<CategoryId>) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : (v as CategoryId))}>
      <SelectTrigger aria-label="カテゴリ" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>すべてのカテゴリ</SelectItem>
        {CATEGORIES.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
