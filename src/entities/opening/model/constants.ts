import { OpeningType, OpeningWallSide } from './types';

export const OPENING_TYPE_LABELS: Record<OpeningType, string> = {
  door: 'Дверь',
  window: 'Окно',
};

export const OPENING_SIDE_LABELS: Record<OpeningWallSide, string> = {
  top: 'Верх',
  right: 'Право',
  bottom: 'Низ',
  left: 'Лево',
};

export const OPENING_TYPES = Object.keys(OPENING_TYPE_LABELS) as OpeningType[];
export const OPENING_SIDES = Object.keys(OPENING_SIDE_LABELS) as OpeningWallSide[];

export const OPENING_DEFAULT_WIDTH: Record<OpeningType, number> = {
  door: 90,
  window: 120,
};
