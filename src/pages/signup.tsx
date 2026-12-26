import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { AuthShell, useAuthRedirect } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAuth } from '@/contexts/auth-context';
import { usePageTitle } from '@/hooks/use-page-title';

const schema = z.object({
  role: z.enum(['resident', 'business']),
  display_name: z.string().trim().min(1, '表示名を入力してください').max(20, '20文字以内で入力してください'),
  email: z.string().trim().email('メールアドレスの形式で入力してください'),
  password: z.string().min(8, '8文字以上で入力してください'),
});

export default function SignupPage() {
  usePageTitle('新規登録');
  const { signUp } = useAuth();
  const { search } = useLocation();
  const [params] = useSearchParams();
  const submit = useAuthRedirect();
  const { register, control, handleSubmit, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: params.get('role') === 'business' ? 'business' : 'resident',
      display_name: '',
      email: '',
      password: '',
    },
  });
  const { errors, isSubmitting } = formState;

  return (
    <AuthShell title="新規登録">
      <form
        noValidate
        className="space-y-5"
        onSubmit={handleSubmit((v) => submit(() => signUp(v), v.role === 'business' ? '/dashboard' : '/map'))}
      >
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <ToggleGroup type="single" aria-label="アカウントの種類" className="grid grid-cols-2" value={field.value} onValueChange={(v) => v && field.onChange(v)}>
              <ToggleGroupItem value="resident" className="h-12 font-bold">一般ユーザー</ToggleGroupItem>
              <ToggleGroupItem value="business" className="h-12 font-bold">事業者</ToggleGroupItem>
            </ToggleGroup>
          )}
        />
        <Field id="display_name" label="表示名" hint="投稿やひとことに表示されます。本名でなくてかまいません" error={errors.display_name?.message}>
          <Input id="display_name" autoComplete="nickname" aria-invalid={!!errors.display_name} aria-describedby="display_name-note" {...register('display_name')} />
        </Field>
        <Field id="email" label="メールアドレス" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email && 'email-note'} {...register('email')} />
        </Field>
        <Field id="password" label="パスワード" hint="8文字以上" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} aria-describedby="password-note" {...register('password')} />
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>無料で登録</Button>
      </form>
      <p className="text-center text-sm">
        登録済みの方は
        <Link to={`/login${search}`} className="ml-1 font-bold underline underline-offset-4">ログイン</Link>
      </p>
    </AuthShell>
  );
}
