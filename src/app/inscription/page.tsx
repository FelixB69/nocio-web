import type { Metadata } from 'next';
import { CredentialsPage } from '@/features/auth/components/credentials-page';

export const metadata: Metadata = { title: 'Créer un compte · Nocio' };

export default function SignUpPage() {
  return <CredentialsPage mode="sign-up" />;
}
