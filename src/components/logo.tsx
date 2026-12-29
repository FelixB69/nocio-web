import Image from 'next/image';
import logo from '@/assets/nocio-logo.svg';

export function Logo({ className }: { readonly className?: string }) {
  return <Image src={logo} alt="Nocio" loading="eager" className={className} />;
}
