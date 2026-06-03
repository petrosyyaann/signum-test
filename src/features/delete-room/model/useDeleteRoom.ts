import { useHousePlanStore } from '@entities/house-plan/model/store';

export function useDeleteRoom() {
  return useHousePlanStore((state) => state.deleteRoom);
}
