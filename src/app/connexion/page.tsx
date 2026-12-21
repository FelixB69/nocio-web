import type { Metadata } from 'next';
import { CredentialsPage } from '@/features/auth/components/credentials-page';

export const metadata: Metadata = { title: 'Se connecter · Nocio' };

export default function SignInPage() {
  return <CredentialsPage mode="sign-in" />;
}
