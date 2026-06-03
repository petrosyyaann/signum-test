export type OpeningType = 'door' | 'window';
export type OpeningWallSide = 'top' | 'right' | 'bottom' | 'left';

export interface Opening {
  id: string;
  roomId: string;
  type: OpeningType;
  side: OpeningWallSide;
  offset: number;
  width: number;
}
