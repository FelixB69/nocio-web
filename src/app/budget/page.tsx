import type { Metadata } from 'next';
import { SessionGate } from '@/features/auth/components/session-gate';
import { BudgetSkeleton } from '@/features/budget/components/budget-layout';
import { BudgetView } from '@/features/budget/components/budget-view';

export const metadata: Metadata = { title: 'Budget · Nocio' };

export default function BudgetPage() {
  return (
    <SessionGate loading={<BudgetSkeleton />}>
      <BudgetView />
    </SessionGate>
  );
}
