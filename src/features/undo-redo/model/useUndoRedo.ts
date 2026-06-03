import { useHousePlanStore } from '@entities/house-plan/model/store';

export function useUndoRedo() {
  const undo = useHousePlanStore((state) => state.undo);
  const redo = useHousePlanStore((state) => state.redo);

  return { undo, redo };
}
