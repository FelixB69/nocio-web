export const boardKeys = {
  all: ['board'] as const,
  /** Every write that changes the board, categories included. */
  writes: ['board-writes'] as const,
};
