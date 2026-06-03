import { useHousePlanStore } from './store';

export const useRooms = () => useHousePlanStore((state) => state.rooms);
export const useSelectedRoomId = () => useHousePlanStore((state) => state.selectedRoomId);
export const useSelectedOpeningId = () => useHousePlanStore((state) => state.selectedOpeningId);
export const useSelectedRoom = () =>
  useHousePlanStore((state) =>
    state.rooms.find((room) => room.id === state.selectedRoomId) ?? null,
  );
export const useOpenings = () => useHousePlanStore((state) => state.openings);
export const useSelectedOpening = () =>
  useHousePlanStore((state) =>
    state.openings.find((opening) => opening.id === state.selectedOpeningId) ?? null,
  );
export const useCanvasState = () => useHousePlanStore((state) => state.canvas);
export const useValidationIssues = () =>
  useHousePlanStore((state) => state.validationIssues);
