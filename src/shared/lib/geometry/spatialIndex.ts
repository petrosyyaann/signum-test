import RBush from 'rbush';
import { Room } from '@entities/room/model/types';
import { getRoomBounds } from './collision';

export interface SpatialItem {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  room: Room;
}

export function buildRoomSpatialIndex(rooms: Room[]) {
  const tree = new RBush<SpatialItem>();

  tree.load(
    rooms.map((room) => ({
      ...getRoomBounds(room),
      room,
    })),
  );

  return tree;
}
