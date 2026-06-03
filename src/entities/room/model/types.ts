export type RoomType =
  | 'bedroom'
  | 'kitchen'
  | 'bathroom'
  | 'living'
  | 'hallway'
  | 'veranda'
  | 'storage';

export type RoomRotation = 0 | 90 | 180 | 270;
export type RoomShapeKind = 'rectangle' | 'triangle' | 'semicircle' | 'custom';

export interface RoomPoint {
  x: number;
  y: number;
}

export interface Room {
  id: string;
  type: RoomType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: RoomRotation;
  color: string;
  shape: RoomShapeKind;
  customPoints: RoomPoint[] | null;
}
