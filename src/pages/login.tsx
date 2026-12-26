import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation } from 'react-router-dom';
import { z } from 'zod';
import { AuthShell, useAuthRedirect } from '@/components/layout/auth-shell';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-context';
import { usePageTitle } from '@/hooks/use-page-title';

const schema = z.object({
  email: z.string().trim().email('メールアドレスの形式で入力してください'),
  password: z.string().min(1, 'パスワードを入力してください'),
});

export default function LoginPage() {
  usePageTitle('ログイン');
  const { signIn } = useAuth();
  const { search } = useLocation();
  const submit = useAuthRedirect();
  const { register, handleSubmit, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting } = formState;

  return (
    <AuthShell title="ログイン">
      <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => submit(() => signIn(v)))}>
        <Field id="email" label="メールアドレス" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email && 'email-note'} {...register('email')} />
        </Field>
        <Field id="password" label="パスワード" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} aria-describedby={errors.password && 'password-note'} {...register('password')} />
        </Field>
        <Button type="submit" className="w-full" disabled={isSubmitting}>ログイン</Button>
      </form>
      <p className="text-center text-sm">
        はじめての方は
        <Link to={`/signup${search}`} className="ml-1 font-bold underline underline-offset-4">新規登録</Link>
      </p>
    </AuthShell>
  );
}
