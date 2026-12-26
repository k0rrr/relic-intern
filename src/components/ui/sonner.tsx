import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      position="top-center"
      toastOptions={{
        classNames: {
          toast: '!bg-foreground !text-background !border-foreground !font-sans !text-sm',
        },
      }}
    />
  );
}
