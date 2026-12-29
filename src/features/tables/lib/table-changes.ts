import type { UpdateTableInput } from '@/lib/api/types';
import type { TableFormValues } from '../schemas/table-form.schema';

export function findTableChanges(
  current: TableFormValues,
  edited: TableFormValues,
): UpdateTableInput | null {
  const changes: UpdateTableInput = {
    ...(edited.name !== current.name && { name: edited.name }),
    ...(edited.seatCount !== current.seatCount && { seatCount: edited.seatCount }),
    ...(edited.isCoupleTable !== current.isCoupleTable && { isCoupleTable: edited.isCoupleTable }),
  };
  return Object.keys(changes).length > 0 ? changes : null;
}
