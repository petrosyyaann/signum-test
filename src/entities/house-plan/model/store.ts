import { produce } from 'immer';
import { temporal } from 'zundo';
import { create } from 'zustand';
import { Opening } from '@entities/opening/model/types';
import { normalizeOpening, resolveOpeningPlacement } from '@entities/opening/model/utils';
import { Room } from '@entities/room/model/types';
import { createRoom, getRotatedDimensions } from '@entities/room/model/utils';
import { HousePlan, ValidationIssue, CanvasScreenRect } from './types';

interface HousePlanStore extends HousePlan {
  validationIssues: ValidationIssue[];
  exportPayload: string;
  importPayload: string;
  isTransportOpen: boolean;
  canvasRect: CanvasScreenRect | null;
  addOpening: (opening: Opening) => void;
  updateOpening: (id: string, patch: Partial<Opening>) => void;
  deleteOpening: (id: string) => void;
  addRoom: (room: Room) => void;
  updateRoom: (id: string, patch: Partial<Room>) => void;
  moveRoom: (id: string, x: number, y: number) => void;
  resizeRoom: (id: string, width: number, height: number) => void;
  selectRoom: (id: string | null) => void;
  selectOpening: (id: string | null) => void;
  deleteRoom: (id: string) => void;
  duplicateRoom: (id: string) => void;
  clearPlan: () => void;
  undo: () => void;
  redo: () => void;
  exportPlan: () => string;
  importPlan: (plan: HousePlan) => void;
  setValidationIssues: (issues: ValidationIssue[]) => void;
  setCanvasRect: (rect: CanvasScreenRect | null) => void;
  setImportPayload: (value: string) => void;
  setTransportOpen: (value: boolean) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  setCanvasTransform: (offsetX: number, offsetY: number, scale: number) => void;
}

const initialPlan: HousePlan = {
  rooms: [],
  openings: [],
  selectedRoomId: null,
  selectedOpeningId: null,
  canvas: {
    width: 2400,
    height: 1600,
    scale: 0.55,
    offsetX: 80,
    offsetY: 60,
    gridSize: 20,
  },
};

function isSameCanvasRect(
  left: CanvasScreenRect | null,
  right: CanvasScreenRect | null,
) {
  if (left === right) {
    return true;
  }

  if (!left || !right) {
    return false;
  }

  return (
    left.left === right.left &&
    left.top === right.top &&
    left.width === right.width &&
    left.height === right.height
  );
}

export const useHousePlanStore = create<HousePlanStore>()(
  temporal(
    (set, get) => ({
      ...initialPlan,
      validationIssues: [],
      exportPayload: '',
      importPayload: '',
      isTransportOpen: false,
      canvasRect: null,
      addOpening: (opening) =>
        set((state) => {
          const room = state.rooms.find((entry) => entry.id === opening.roomId);
          const normalizedOpening = room
            ? resolveOpeningPlacement(opening, room, state.openings)
            : opening;
          return {
            openings: [...state.openings, normalizedOpening],
            selectedOpeningId: normalizedOpening.id,
            selectedRoomId: normalizedOpening.roomId,
          };
        }),
      updateOpening: (id, patch) =>
        set(
          produce<HousePlanStore>((state) => {
            const opening = state.openings.find((entry) => entry.id === id);
            if (!opening) {
              return;
            }
            Object.assign(opening, patch);
            const room = state.rooms.find((entry) => entry.id === opening.roomId);
            if (!room) {
              return;
            }
            Object.assign(opening, resolveOpeningPlacement(opening, room, state.openings));
          }),
        ),
      deleteOpening: (id) =>
        set((state) => ({
          openings: state.openings.filter((opening) => opening.id !== id),
          selectedOpeningId: state.selectedOpeningId === id ? null : state.selectedOpeningId,
        })),
      addRoom: (room) =>
        set((state) => ({
          rooms: [...state.rooms, room],
          selectedRoomId: room.id,
          selectedOpeningId: null,
        })),
      updateRoom: (id, patch) =>
        set(
          produce<HousePlanStore>((state) => {
            const room = state.rooms.find((entry) => entry.id === id);
            if (!room) {
              return;
            }
            Object.assign(room, patch);
            state.openings = state.openings.map((opening) =>
              opening.roomId === id
                ? resolveOpeningPlacement(normalizeOpening(opening, room), room, state.openings)
                : opening,
            );
          }),
        ),
      moveRoom: (id, x, y) =>
        set(
          produce<HousePlanStore>((state) => {
            const room = state.rooms.find((entry) => entry.id === id);
            if (!room) {
              return;
            }
            room.x = x;
            room.y = y;
          }),
        ),
      resizeRoom: (id, width, height) =>
        set(
          produce<HousePlanStore>((state) => {
            const room = state.rooms.find((entry) => entry.id === id);
            if (!room) {
              return;
            }
            room.width = width;
            room.height = height;
            state.openings = state.openings.map((opening) =>
              opening.roomId === id
                ? resolveOpeningPlacement(normalizeOpening(opening, room), room, state.openings)
                : opening,
            );
          }),
        ),
      selectRoom: (id) => set({ selectedRoomId: id, selectedOpeningId: null }),
      selectOpening: (id) =>
        set((state) => {
          const opening = state.openings.find((entry) => entry.id === id);
          return {
            selectedOpeningId: id,
            selectedRoomId: opening?.roomId ?? state.selectedRoomId,
          };
        }),
      deleteRoom: (id) =>
        set((state) => ({
          rooms: state.rooms.filter((room) => room.id !== id),
          openings: state.openings.filter((opening) => opening.roomId !== id),
          selectedRoomId: state.selectedRoomId === id ? null : state.selectedRoomId,
          selectedOpeningId:
            state.openings.some((opening) => opening.roomId === id && opening.id === state.selectedOpeningId)
              ? null
              : state.selectedOpeningId,
        })),
      duplicateRoom: (id) => {
        const room = get().rooms.find((entry) => entry.id === id);
        if (!room) {
          return;
        }

        const dimensions = getRotatedDimensions(room);
        const copy = createRoom(
          room.type,
          {
            x: room.x + dimensions.width / 2,
            y: room.y + dimensions.height / 2,
          },
          get().rooms.filter((entry) => entry.type === room.type).length + 1,
        );

        set((state) => ({
          rooms: [
            ...state.rooms,
            {
              ...copy,
              width: room.width,
              height: room.height,
              rotation: room.rotation,
              color: room.color,
              shape: room.shape,
              customPoints: room.customPoints,
              name: `${room.name} копия`,
            },
          ],
          openings: [
            ...state.openings,
            ...state.openings
              .filter((opening) => opening.roomId === room.id)
              .map((opening) => ({
                ...opening,
                id: crypto.randomUUID(),
                roomId: copy.id,
              })),
          ],
          selectedRoomId: copy.id,
          selectedOpeningId: null,
        }));
      },
      clearPlan: () =>
        set({
          rooms: [],
          openings: [],
          selectedRoomId: null,
          selectedOpeningId: null,
          validationIssues: [],
        }),
      undo: () => {
        useHousePlanStore.temporal.getState().undo();
      },
      redo: () => {
        useHousePlanStore.temporal.getState().redo();
      },
      exportPlan: () => {
        const { rooms, selectedRoomId, canvas } = get();
        const { openings, selectedOpeningId } = get();
        const payload = JSON.stringify(
          { rooms, openings, selectedRoomId, selectedOpeningId, canvas },
          null,
          2,
        );
        set({ exportPayload: payload, importPayload: payload, isTransportOpen: true });
        return payload;
      },
      importPlan: (plan) =>
        set({
          rooms: plan.rooms,
          openings: plan.openings ?? [],
          selectedRoomId: plan.selectedRoomId,
          selectedOpeningId: plan.selectedOpeningId ?? null,
          canvas: plan.canvas,
          validationIssues: [],
          isTransportOpen: false,
        }),
      setValidationIssues: (issues) => set({ validationIssues: issues }),
      setCanvasRect: (rect) =>
        set((state) => (isSameCanvasRect(state.canvasRect, rect) ? state : { canvasRect: rect })),
      setImportPayload: (value) => set({ importPayload: value }),
      setTransportOpen: (value) => set({ isTransportOpen: value }),
      zoomIn: () =>
        set((state) => ({
          canvas: {
            ...state.canvas,
            scale: Math.min(2.5, Number((state.canvas.scale + 0.1).toFixed(2))),
          },
        })),
      zoomOut: () =>
        set((state) => ({
          canvas: {
            ...state.canvas,
            scale: Math.max(0.2, Number((state.canvas.scale - 0.1).toFixed(2))),
          },
        })),
      resetView: () =>
        set((state) => ({
          canvas: {
            ...state.canvas,
            scale: initialPlan.canvas.scale,
            offsetX: initialPlan.canvas.offsetX,
            offsetY: initialPlan.canvas.offsetY,
          },
        })),
      setCanvasTransform: (offsetX, offsetY, scale) =>
        set((state) => ({
          canvas: {
            ...state.canvas,
            offsetX,
            offsetY,
            scale,
          },
        })),
    }),
    {
      partialize: (state) => ({
        rooms: state.rooms,
        openings: state.openings,
        selectedRoomId: state.selectedRoomId,
        selectedOpeningId: state.selectedOpeningId,
        canvas: state.canvas,
      }),
    },
  ),
);
