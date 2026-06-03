import { CanvasScreenRect } from '@entities/house-plan/model/types';

export interface ScreenPoint {
  x: number;
  y: number;
}

export function clientToCanvasPoint(
  point: ScreenPoint,
  rect: CanvasScreenRect,
  scale: number,
  offsetX: number,
  offsetY: number,
) {
  return {
    x: (point.x - rect.left - offsetX) / scale,
    y: (point.y - rect.top - offsetY) / scale,
  };
}
