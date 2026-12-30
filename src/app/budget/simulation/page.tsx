import type { Metadata } from 'next';
import { SessionGate } from '@/features/auth/components/session-gate';
import { SimulationSkeleton } from '@/features/budget/components/simulation-layout';
import { SimulationView } from '@/features/budget/components/simulation-view';

export const metadata: Metadata = { title: 'Simulation du budget · Nocio' };

export default function SimulationPage() {
  return (
    <SessionGate loading={<SimulationSkeleton />}>
      <SimulationView />
    </SessionGate>
  );
}
