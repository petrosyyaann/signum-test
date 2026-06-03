import { useHousePlanStore } from '@entities/house-plan/model/store';

export function useMoveRoom() {
  return useHousePlanStore((state) => state.moveRoom);
}
