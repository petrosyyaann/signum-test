import { Room } from '@entities/room/model/types';
import { Opening } from '@entities/opening/model/types';

export interface HousePlan {
  rooms: Room[];
  openings: Opening[];
  selectedRoomId: string | null;
  selectedOpeningId: string | null;
  canvas: {
    width: number;
    height: number;
    scale: number;
    offsetX: number;
    offsetY: number;
    gridSize: number;
  };
}

export interface ValidationIssue {
  id: string;
  roomIds: string[];
  severity: 'error' | 'warning';
  message: string;
  type: 'intersection' | 'out_of_bounds' | 'invalid_size' | 'disconnected_plan';
}

export interface CanvasScreenRect {
  left: number;
  top: number;
  width: number;
  height: number;
}
