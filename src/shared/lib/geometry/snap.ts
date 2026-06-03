import { Room } from '@entities/room/model/types';
import { getRoomBounds, roomsIntersect, roomsTouch } from './collision';

export function snapToGrid(value: number, gridSize: number) {
  return Math.round(value / gridSize) * gridSize;
}

export function getRoomEdges(room: Room) {
  const bounds = getRoomBounds(room);

  return {
    left: bounds.minX,
    right: bounds.maxX,
    top: bounds.minY,
    bottom: bounds.maxY,
    centerX: (bounds.minX + bounds.maxX) / 2,
    centerY: (bounds.minY + bounds.maxY) / 2,
  };
}

function maybeSnap(current: number, target: number, threshold: number) {
  return Math.abs(current - target) <= threshold ? current - target : null;
}

function uniqueNumbers(values: number[]) {
  return [...new Set(values.map((value) => Math.round(value)))];
}

function rangeByGrid(start: number, end: number, gridSize: number) {
  const safeStart = Math.min(start, end);
  const safeEnd = Math.max(start, end);
  const first = snapToGrid(safeStart, gridSize);
  const result: number[] = [];

  for (let value = first; value <= safeEnd; value += gridSize) {
    if (value >= safeStart && value <= safeEnd) {
      result.push(value);
    }
  }

  if (result.length === 0) {
    result.push(snapToGrid((safeStart + safeEnd) / 2, gridSize));
  }

  return uniqueNumbers([safeStart, safeEnd, ...result]);
}

function isPlacementConnected(room: Room, rooms: Room[]) {
  return rooms.some((neighbor) => neighbor.id !== room.id && roomsTouch(room, neighbor));
}

function isPlacementValid(room: Room, rooms: Room[]) {
  return rooms.every((neighbor) => neighbor.id === room.id || !roomsIntersect(room, neighbor));
}

export function clampRoomToBounds(
  room: Room,
  canvasWidth: number,
  canvasHeight: number,
) {
  const bounds = getRoomBounds(room);
  let nextX = room.x;
  let nextY = room.y;

  if (bounds.minX < 0) {
    nextX -= bounds.minX;
  }
  if (bounds.minY < 0) {
    nextY -= bounds.minY;
  }
  if (bounds.maxX > canvasWidth) {
    nextX -= bounds.maxX - canvasWidth;
  }
  if (bounds.maxY > canvasHeight) {
    nextY -= bounds.maxY - canvasHeight;
  }

  return { x: nextX, y: nextY };
}

function getAttachedCandidates(room: Room, rooms: Room[], gridSize: number) {
  const bounds = getRoomBounds(room);
  const roomWidth = bounds.maxX - bounds.minX;
  const roomHeight = bounds.maxY - bounds.minY;

  return rooms
    .filter((neighbor) => neighbor.id !== room.id)
    .flatMap((neighbor) => {
      const neighborEdges = getRoomEdges(neighbor);
      const horizontalMin = neighborEdges.left - roomWidth + gridSize;
      const horizontalMax = neighborEdges.right - gridSize;
      const verticalMin = neighborEdges.top - roomHeight + gridSize;
      const verticalMax = neighborEdges.bottom - gridSize;
      const verticalPositions = rangeByGrid(verticalMin, verticalMax, gridSize);
      const horizontalPositions = rangeByGrid(horizontalMin, horizontalMax, gridSize);

      return [
        ...verticalPositions.map((y) => ({
          x: neighborEdges.left - roomWidth,
          y,
        })),
        ...verticalPositions.map((y) => ({
          x: neighborEdges.right,
          y,
        })),
        ...horizontalPositions.map((x) => ({
          x,
          y: neighborEdges.top - roomHeight,
        })),
        ...horizontalPositions.map((x) => ({
          x,
          y: neighborEdges.bottom,
        })),
      ];
    });
}

function findNearestAttachedCandidate(room: Room, rooms: Room[], gridSize: number) {
  return getAttachedCandidates(room, rooms, gridSize)
    .map((candidate) => {
      const candidateRoom = { ...room, x: candidate.x, y: candidate.y };
      return {
        ...candidate,
        distance: Math.hypot(candidate.x - room.x, candidate.y - room.y),
        valid: isPlacementValid(candidateRoom, rooms) && isPlacementConnected(candidateRoom, rooms),
      };
    })
    .filter((candidate) => candidate.valid)
    .sort((left, right) => left.distance - right.distance)[0];
}

export function getNearestAttachedPosition(room: Room, rooms: Room[], gridSize: number) {
  const bestCandidate = findNearestAttachedCandidate(room, rooms, gridSize);
  return bestCandidate ? { x: bestCandidate.x, y: bestCandidate.y } : { x: room.x, y: room.y };
}

export function snapRoomToNeighbors(
  room: Room,
  rooms: Room[],
  threshold: number,
  gridSize: number,
  options?: { requireAttachment?: boolean },
) {
  let nextX = snapToGrid(room.x, gridSize);
  let nextY = snapToGrid(room.y, gridSize);

  for (const neighbor of rooms) {
    if (neighbor.id === room.id) {
      continue;
    }

    const draft = { ...room, x: nextX, y: nextY };
    const currentEdges = getRoomEdges(draft);
    const neighborEdges = getRoomEdges(neighbor);

    const horizontalCandidates = [
      maybeSnap(currentEdges.left, neighborEdges.left, threshold),
      maybeSnap(currentEdges.left, neighborEdges.right, threshold),
      maybeSnap(currentEdges.right, neighborEdges.left, threshold),
      maybeSnap(currentEdges.right, neighborEdges.right, threshold),
      maybeSnap(currentEdges.centerX, neighborEdges.centerX, threshold),
    ].filter((value): value is number => value !== null);

    const verticalCandidates = [
      maybeSnap(currentEdges.top, neighborEdges.top, threshold),
      maybeSnap(currentEdges.top, neighborEdges.bottom, threshold),
      maybeSnap(currentEdges.bottom, neighborEdges.top, threshold),
      maybeSnap(currentEdges.bottom, neighborEdges.bottom, threshold),
      maybeSnap(currentEdges.centerY, neighborEdges.centerY, threshold),
    ].filter((value): value is number => value !== null);

    if (horizontalCandidates.length > 0) {
      const delta = horizontalCandidates[0];
      if (delta !== undefined) {
        nextX -= delta;
      }
      draft.x = nextX;
    }

    if (verticalCandidates.length > 0) {
      const delta = verticalCandidates[0];
      if (delta !== undefined) {
        nextY -= delta;
      }
      draft.y = nextY;
    }
  }

  const snappedRoom = { ...room, x: nextX, y: nextY };
  if (!options?.requireAttachment || rooms.length <= 1) {
    return { x: nextX, y: nextY };
  }

  if (isPlacementConnected(snappedRoom, rooms) && isPlacementValid(snappedRoom, rooms)) {
    return { x: nextX, y: nextY };
  }

  return getNearestAttachedPosition(snappedRoom, rooms, gridSize);
}
