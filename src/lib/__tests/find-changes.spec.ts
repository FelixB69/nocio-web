import { describe, expect, it } from 'vitest';
import { findChanges } from '../find-changes';

const PHOTO = { name: 'Photo', estimateInCents: 180_000 as number | null };

describe('findChanges', () => {
  it('should keep only the changed fields, given an erased estimate', () => {
    expect(findChanges(PHOTO, { name: 'Photo', estimateInCents: null })).toEqual({
      estimateInCents: null,
    });
  });

  it('should ignore the fields that are not edited, given a larger object', () => {
    const current = { ...PHOTO, id: '1' };

    expect(findChanges<typeof PHOTO>(current, { name: 'Film', estimateInCents: 180_000 })).toEqual({
      name: 'Film',
    });
  });

  it('should return null, given nothing changed', () => {
    expect(findChanges(PHOTO, { ...PHOTO })).toBeNull();
  });
});
