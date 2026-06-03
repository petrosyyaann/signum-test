import { useHousePlanStore } from '@entities/house-plan/model/store';

export function useResizeRoom() {
  return useHousePlanStore((state) => state.resizeRoom);
}
