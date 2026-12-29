import { describe, expect, it } from 'vitest';
import { findTableChanges } from '../table-changes';

const LILAS = { name: 'Lilas', seatCount: 8, isCoupleTable: false };

describe('findTableChanges', () => {
  it('should keep only the changed fields, given a new seat count', () => {
    const edited = { ...LILAS, seatCount: 10 };

    const changes = findTableChanges(LILAS, edited);

    expect(changes).toEqual({ seatCount: 10 });
  });

  it('should keep every changed field, given a new name and a couple table', () => {
    const edited = { name: 'Mariés', seatCount: 8, isCoupleTable: true };

    const changes = findTableChanges(LILAS, edited);

    expect(changes).toEqual({ name: 'Mariés', isCoupleTable: true });
  });

  it('should return null, given nothing changed', () => {
    const edited = { ...LILAS };

    const changes = findTableChanges(LILAS, edited);

    expect(changes).toBeNull();
  });
});
