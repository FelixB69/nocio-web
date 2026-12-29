import type { Metadata } from 'next';
import { Suspense } from 'react';
import { NewPasswordPage } from '@/features/auth/components/new-password-page';

export const metadata: Metadata = { title: 'Nouveau mot de passe · Nocio' };

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <NewPasswordPage />
    </Suspense>
  );
}
