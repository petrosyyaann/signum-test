import { Room } from '@entities/room/model/types';
import { ValidationIssue } from './types';
import { buildRoomSpatialIndex } from '@shared/lib/geometry/spatialIndex';
import { getRoomBounds, roomsIntersect, roomsTouch } from '@shared/lib/geometry/collision';

export function validateHousePlan(
  rooms: Room[],
  canvas: { width: number; height: number },
) {
  const issues: ValidationIssue[] = [];
  const spatialIndex = buildRoomSpatialIndex(rooms);
  const seenPairs = new Set<string>();

  for (const room of rooms) {
    if (room.width <= 0 || room.height <= 0) {
      issues.push({
        id: `invalid-size-${room.id}`,
        roomIds: [room.id],
        severity: 'error',
        type: 'invalid_size',
        message: `Комната "${room.name}" имеет некорректный размер.`,
      });
    }

    const bounds = getRoomBounds(room);

    if (
      bounds.minX < 0 ||
      bounds.minY < 0 ||
      bounds.maxX > canvas.width ||
      bounds.maxY > canvas.height
    ) {
      issues.push({
        id: `out-of-bounds-${room.id}`,
        roomIds: [room.id],
        severity: 'error',
        type: 'out_of_bounds',
        message: `Комната "${room.name}" выходит за границы рабочей области.`,
      });
    }

    const candidates = spatialIndex.search(bounds);

    for (const candidate of candidates) {
      if (candidate.room.id === room.id) {
        continue;
      }

      const pairId = [room.id, candidate.room.id].sort().join(':');
      if (seenPairs.has(pairId)) {
        continue;
      }

      if (roomsIntersect(room, candidate.room)) {
        seenPairs.add(pairId);
        issues.push({
          id: `intersection-${pairId}`,
          roomIds: [room.id, candidate.room.id],
          severity: 'error',
          type: 'intersection',
          message: `Комнаты "${room.name}" и "${candidate.room.name}" пересекаются.`,
        });
      }
    }
  }

  if (rooms.length > 1) {
    const visited = new Set<string>();
    const adjacency = new Map<string, string[]>();

    for (const room of rooms) {
      adjacency.set(room.id, []);
    }

    for (let index = 0; index < rooms.length; index += 1) {
      for (let innerIndex = index + 1; innerIndex < rooms.length; innerIndex += 1) {
        const source = rooms[index];
        const target = rooms[innerIndex];
        if (!source || !target) {
          continue;
        }

        if (roomsTouch(source, target)) {
          adjacency.get(source.id)?.push(target.id);
          adjacency.get(target.id)?.push(source.id);
        }
      }
    }

    const firstRoom = rooms[0];
    if (!firstRoom) {
      return issues;
    }

    const stack = [firstRoom.id];
    while (stack.length > 0) {
      const current = stack.pop();
      if (!current || visited.has(current)) {
        continue;
      }
      visited.add(current);
      stack.push(...(adjacency.get(current) ?? []));
    }

    for (const room of rooms) {
      if (!visited.has(room.id)) {
        issues.push({
          id: `disconnected-${room.id}`,
          roomIds: [room.id],
          severity: 'warning',
          type: 'disconnected_plan',
          message: `Комната "${room.name}" не связана с остальным планом.`,
        });
      }
    }
  }

  return issues;
}
