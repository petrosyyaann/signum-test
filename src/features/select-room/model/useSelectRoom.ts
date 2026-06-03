import { useHousePlanStore } from '@entities/house-plan/model/store';

export function useSelectRoom() {
  return useHousePlanStore((state) => state.selectRoom);
}
