import { ROOM_DEFAULTS, ROOM_TYPE_LABELS } from './constants';
import { Room, RoomPoint, RoomType } from './types';

const SEMICIRCLE_SEGMENTS = 24;
export const DEFAULT_CUSTOM_POINTS: RoomPoint[] = [
  { x: 0, y: 40 },
  { x: 120, y: 0 },
  { x: 220, y: 60 },
  { x: 180, y: 140 },
  { x: 40, y: 130 },
];

export function createRoom(
  type: RoomType,
  position: Pick<Room, 'x' | 'y'>,
  index = 1,
): Room {
  const preset = ROOM_DEFAULTS[type];

  return {
    id: crypto.randomUUID(),
    type,
    name: `${ROOM_TYPE_LABELS[type]} ${index}`,
    x: position.x,
    y: position.y,
    width: preset.width,
    height: preset.height,
    rotation: 0,
    color: preset.color,
    shape: 'rectangle',
    customPoints: null,
  };
}

export function getRoomDisplayName(room: Room) {
  return room.name.trim() || ROOM_TYPE_LABELS[room.type];
}

export function getRotatedDimensions(room: Room) {
  const points = getRoomLocalPoints(room);
  const maxX = Math.max(...points.map((point) => point.x));
  const maxY = Math.max(...points.map((point) => point.y));

  return { width: maxX, height: maxY };
}

function rotatePoint(point: RoomPoint, angle: number, centerX: number, centerY: number): RoomPoint {
  const translatedX = point.x - centerX;
  const translatedY = point.y - centerY;

  return {
    x: translatedX * Math.cos(angle) - translatedY * Math.sin(angle) + centerX,
    y: translatedX * Math.sin(angle) + translatedY * Math.cos(angle) + centerY,
  };
}

function getBaseRoomPoints(room: Room): RoomPoint[] {
  switch (room.shape) {
    case 'triangle':
      return [
        { x: 0, y: room.height },
        { x: room.width / 2, y: 0 },
        { x: room.width, y: room.height },
      ];
    case 'semicircle': {
      const points: RoomPoint[] = [];
      for (let index = 0; index <= SEMICIRCLE_SEGMENTS; index += 1) {
        const angle = Math.PI - (Math.PI * index) / SEMICIRCLE_SEGMENTS;
        points.push({
          x: room.width / 2 + (room.width / 2) * Math.cos(angle),
          y: room.height - room.height * Math.sin(angle),
        });
      }
      return points;
    }
    case 'custom':
      return room.customPoints && room.customPoints.length >= 3
        ? room.customPoints
        : DEFAULT_CUSTOM_POINTS;
    case 'rectangle':
    default:
      return [
        { x: 0, y: 0 },
        { x: room.width, y: 0 },
        { x: room.width, y: room.height },
        { x: 0, y: room.height },
      ];
  }
}

export function getRoomLocalPoints(room: Room) {
  const basePoints = getBaseRoomPoints(room);
  if (room.rotation === 0) {
    return basePoints;
  }

  const angle = (room.rotation * Math.PI) / 180;
  const centerX = room.width / 2;
  const centerY = room.height / 2;
  const rotatedPoints = basePoints.map((point) => rotatePoint(point, angle, centerX, centerY));
  const minX = Math.min(...rotatedPoints.map((point) => point.x));
  const minY = Math.min(...rotatedPoints.map((point) => point.y));

  return rotatedPoints.map((point) => ({
    x: point.x - minX,
    y: point.y - minY,
  }));
}

export function getRoomAbsolutePoints(room: Room) {
  return getRoomLocalPoints(room).map((point) => ({
    x: point.x + room.x,
    y: point.y + room.y,
  }));
}

export function serializeCustomPoints(points: RoomPoint[] | null) {
  return (points ?? DEFAULT_CUSTOM_POINTS)
    .map((point) => `${Math.round(point.x)},${Math.round(point.y)}`)
    .join('\n');
}

export function parseCustomPoints(value: string) {
  const points = value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line): RoomPoint | null => {
      const parts = line.split(',').map((chunk) => chunk.trim());
      const x = Number(parts[0] ?? Number.NaN);
      const y = Number(parts[1] ?? Number.NaN);
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        return null;
      }
      return { x, y };
    })
    .filter((point): point is RoomPoint => point !== null);

  return points.length >= 3 ? points : null;
}
