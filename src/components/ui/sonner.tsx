import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      offset="calc(var(--header-h) + 0.5rem)"
      mobileOffset={{ top: 'calc(var(--header-h) + 0.5rem)' }}
      toastOptions={{
        classNames: {
          toast: '!bg-foreground !text-background !border-foreground !font-sans !text-sm',
        },
      }}
    />
  );
}
