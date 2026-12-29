import { createDeletions } from '@/lib/flush-deletions';
import { sendTicketDeletion } from './send-operation';

export const ticketDeletions = createDeletions(sendTicketDeletion);
