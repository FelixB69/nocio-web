import { SessionGate } from '@/features/auth/components/session-gate';
import { HomeSkeleton } from '@/features/home/components/home-layout';
import { HomeView } from '@/features/home/components/home-view';

export default function HomePage() {
  return (
    <SessionGate loading={<HomeSkeleton />}>
      <HomeView />
    </SessionGate>
  );
}
