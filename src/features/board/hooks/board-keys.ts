export const boardKeys = {
  all: ['board'] as const,
  /** Every write that changes the board, categories included. */
  writes: ['board-writes'] as const,
  /** Mutations with this scope run one after the other. */
  writeScope: { id: 'board-writes' },
};
