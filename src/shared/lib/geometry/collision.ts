import polygonClipping from 'polygon-clipping';
import type { Geom } from 'polygon-clipping';
import { Room } from '@entities/room/model/types';
import { getRoomAbsolutePoints } from '@entities/room/model/utils';

export interface RoomBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function getRoomBounds(room: Room): RoomBounds {
  const points = getRoomAbsolutePoints(room);
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);

  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

export function boundsOverlap(a: RoomBounds, b: RoomBounds) {
  return a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY;
}

function toPolygon(room: Room): Geom {
  const points = getRoomAbsolutePoints(room);
  const firstPoint = points[0];
  if (!firstPoint) {
    return [];
  }

  const polygonPoints = points.map((point) => [point.x, point.y] as [number, number]);

  return [
    [
      ...polygonPoints,
      [firstPoint.x, firstPoint.y] as [number, number],
    ],
  ];
}

export function roomsIntersect(a: Room, b: Room) {
  if (!boundsOverlap(getRoomBounds(a), getRoomBounds(b))) {
    return false;
  }

  const intersection = polygonClipping.intersection(toPolygon(a), toPolygon(b));
  return Array.isArray(intersection) && intersection.length > 0;
}

export function roomsTouch(a: Room, b: Room) {
  const boundsA = getRoomBounds(a);
  const boundsB = getRoomBounds(b);

  const horizontalTouch =
    (boundsA.maxX === boundsB.minX || boundsA.minX === boundsB.maxX) &&
    Math.min(boundsA.maxY, boundsB.maxY) > Math.max(boundsA.minY, boundsB.minY);
  const verticalTouch =
    (boundsA.maxY === boundsB.minY || boundsA.minY === boundsB.maxY) &&
    Math.min(boundsA.maxX, boundsB.maxX) > Math.max(boundsA.minX, boundsB.minX);

  return horizontalTouch || verticalTouch;
}
