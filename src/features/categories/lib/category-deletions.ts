import { sendCategoryDeletion } from '@/features/board/lib/send-operation';
import { createDeletions } from '@/lib/flush-deletions';

export const categoryDeletions = createDeletions(sendCategoryDeletion);
