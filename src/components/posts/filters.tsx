import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AREAS, CATEGORIES } from '@/lib/constants';
import type { CategoryId } from '@/types';

const ALL = 'all';

export function AreaSelect({ value, onChange, className }: { value: string | undefined; onChange: (value: string) => void; className?: string }) {
  return (
    <Select value={value ?? ''} onValueChange={onChange}>
      <SelectTrigger aria-label="エリア" className={className}>
        <SelectValue placeholder="エリアを選ぶ" />
      </SelectTrigger>
      <SelectContent>
        {AREAS.map((a) => (
          <SelectItem key={a.id} value={a.id}>
            {a.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

interface OptionalProps<T> {
  value: T | undefined;
  onChange: (value: T | undefined) => void;
}

export function AreaFilter({ value, onChange }: OptionalProps<string>) {
  return <AllSelect label="エリア" all="すべてのエリア" options={AREAS.map((a) => [a.id, a.name])} value={value} onChange={onChange} />;
}

export function CategoryFilter({ value, onChange }: OptionalProps<CategoryId>) {
  return (
    <AllSelect
      label="カテゴリ"
      all="すべてのカテゴリ"
      options={CATEGORIES.map((c) => [c.id, c.label])}
      value={value}
      onChange={(v) => onChange(v as CategoryId | undefined)}
    />
  );
}

function AllSelect({ label, all, options, value, onChange }: OptionalProps<string> & { label: string; all: string; options: [string, string][] }) {
  return (
    <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : v)}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{all}</SelectItem>
        {options.map(([id, name]) => (
          <SelectItem key={id} value={id}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
