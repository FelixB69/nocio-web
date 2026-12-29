import type { Metadata } from 'next';
import { SessionGate } from '@/features/auth/components/session-gate';
import { TablesSkeleton } from '@/features/tables/components/tables-layout';
import { TablesView } from '@/features/tables/components/tables-view';

export const metadata: Metadata = { title: 'Tables · Nocio' };

export default function TablesPage() {
  return (
    <SessionGate loading={<TablesSkeleton />}>
      <TablesView />
    </SessionGate>
  );
}
