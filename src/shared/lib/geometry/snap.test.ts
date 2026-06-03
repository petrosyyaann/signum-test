import { describe, expect, it } from 'vitest';
import { clampRoomToBounds, getNearestAttachedPosition, snapToGrid } from './snap';
import { Room } from '@entities/room/model/types';

const baseRoom: Room = {
  id: 'a',
  type: 'living',
  name: 'A',
  x: 100,
  y: 100,
  width: 200,
  height: 200,
  rotation: 0,
  color: '#fff',
  shape: 'rectangle',
  customPoints: null,
};

describe('snap utils', () => {
  it('snaps value to grid', () => {
    expect(snapToGrid(47, 20)).toBe(40);
    expect(snapToGrid(53, 20)).toBe(60);
  });

  it('clamps room into canvas bounds', () => {
    const clamped = clampRoomToBounds({ ...baseRoom, x: -30, y: 500 }, 400, 400);
    expect(clamped).toEqual({ x: 0, y: 200 });
  });

  it('finds nearest attached wall-to-wall position', () => {
    const moving: Room = { ...baseRoom, id: 'b', x: 390, y: 110, width: 100, height: 100 };
    const attached = getNearestAttachedPosition(moving, [baseRoom], 20);

    expect(attached).toEqual({ x: 300, y: 100 });
  });
});
