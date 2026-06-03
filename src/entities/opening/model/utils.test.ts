import { describe, expect, it } from 'vitest';
import { Opening } from './types';
import {
  getOpeningAllowedRanges,
  getWallCenterOffset,
  moveOpeningAlongWall,
  resizeOpeningFromEnd,
  resizeOpeningFromStart,
} from './utils';
import { Room } from '@entities/room/model/types';

const room: Room = {
  id: 'room-1',
  type: 'living',
  name: 'Living',
  x: 0,
  y: 0,
  width: 400,
  height: 300,
  rotation: 0,
  color: '#fff',
  shape: 'rectangle',
  customPoints: null,
};

const openingA: Opening = {
  id: 'opening-a',
  roomId: room.id,
  type: 'window',
  side: 'top',
  offset: 40,
  width: 100,
};

const openingB: Opening = {
  id: 'opening-b',
  roomId: room.id,
  type: 'door',
  side: 'top',
  offset: 220,
  width: 90,
};

describe('opening utils', () => {
  it('returns allowed ranges without overlapping siblings', () => {
    const moving: Opening = { ...openingA, id: 'moving', width: 80, offset: 0 };
    const ranges = getOpeningAllowedRanges(moving, room, [openingA, openingB]);

    expect(ranges).toEqual([
      { start: 140, end: 140 },
      { start: 310, end: 320 },
    ]);
  });

  it('snaps opening to wall center when close enough', () => {
    const moving: Opening = { ...openingA, id: 'moving', width: 100, offset: 130 };
    const centered = moveOpeningAlongWall(moving, room, [], 142);

    expect(centered.offset).toBe(getWallCenterOffset(room, 'top', moving.width));
  });

  it('prevents start resize from crossing previous sibling', () => {
    const resized = resizeOpeningFromStart(openingB, room, [openingA, openingB], 60);
    expect(resized.offset).toBe(openingA.offset + openingA.width);
  });

  it('prevents end resize from crossing next sibling or wall edge', () => {
    const resized = resizeOpeningFromEnd(openingA, room, [openingA, openingB], 260);
    expect(resized.width).toBe(openingB.offset - openingA.offset);
  });
});
