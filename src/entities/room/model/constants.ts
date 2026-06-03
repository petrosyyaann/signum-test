import { RoomShapeKind, RoomType } from './types';

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  bedroom: 'Спальня',
  kitchen: 'Кухня',
  bathroom: 'Санузел',
  living: 'Гостиная',
  hallway: 'Коридор',
  veranda: 'Веранда',
  storage: 'Кладовая',
};

export const ROOM_DEFAULTS: Record<
  RoomType,
  { width: number; height: number; color: string }
> = {
  bedroom: { width: 320, height: 260, color: '#7fb3d5' },
  kitchen: { width: 280, height: 240, color: '#97c46c' },
  bathroom: { width: 180, height: 160, color: '#6fc6d9' },
  living: { width: 360, height: 300, color: '#efab73' },
  hallway: { width: 240, height: 140, color: '#d0b37a' },
  veranda: { width: 320, height: 160, color: '#86c2aa' },
  storage: { width: 160, height: 140, color: '#b399d4' },
};

export const ROOM_TYPES = Object.keys(ROOM_TYPE_LABELS) as RoomType[];

export const ROOM_SHAPE_LABELS: Record<RoomShapeKind, string> = {
  rectangle: 'Прямоугольник',
  triangle: 'Треугольник',
  semicircle: 'Полукруг',
  custom: 'Своя форма',
};

export const ROOM_SHAPES = Object.keys(ROOM_SHAPE_LABELS) as RoomShapeKind[];
export const ROOM_PRESET_SHAPES: RoomShapeKind[] = ['rectangle', 'triangle', 'semicircle'];
