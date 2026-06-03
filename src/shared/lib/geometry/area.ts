import area from '@turf/area';
import { polygon } from '@turf/helpers';
import { Room } from '@entities/room/model/types';
import { getRoomAbsolutePoints } from '@entities/room/model/utils';

export function getRoomArea(room: Room) {
  const points = getRoomAbsolutePoints(room);
  const firstPoint = points[0];
  if (!firstPoint) {
    return 0;
  }

  return area(
    polygon([
      [...points.map((point) => [point.x, point.y] as [number, number]), [firstPoint.x, firstPoint.y]],
    ]),
  );
}
