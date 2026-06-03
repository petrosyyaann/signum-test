import { DragEndEvent, DndContext } from '@dnd-kit/core';
import { useCallback, useMemo } from 'react';
import { useCanvasState, useRooms } from '@entities/house-plan/model/selectors';
import { useHousePlanStore } from '@entities/house-plan/model/store';
import { CanvasScreenRect } from '@entities/house-plan/model/types';
import { RoomType } from '@entities/room/model/types';
import { ROOM_DEFAULTS } from '@entities/room/model/constants';
import { createRoom } from '@features/add-room/model/createRoom';
import { clientToCanvasPoint } from '@shared/lib/canvas/coordinates';
import {
  clampRoomToBounds,
  getNearestAttachedPosition,
  snapToGrid,
} from '@shared/lib/geometry/snap';
import { useDebouncedEffect } from '@shared/hooks/useDebouncedEffect';
import { validateHousePlan } from '@entities/house-plan/model/validation';
import { InspectorPanel } from '@widgets/inspector-panel/ui/InspectorPanel';
import { PlanCanvas } from '@widgets/plan-canvas/ui/PlanCanvas';
import { RoomPalette } from '@widgets/room-palette/ui/RoomPalette';
import { Toolbar } from '@widgets/toolbar/ui/Toolbar';
import { ValidationPanel } from '@widgets/validation-panel/ui/ValidationPanel';

export function HomeConfiguratorPage() {
  const rooms = useRooms();
  const canvas = useCanvasState();
  const addRoom = useHousePlanStore((state) => state.addRoom);
  const setValidationIssues = useHousePlanStore((state) => state.setValidationIssues);
  const setCanvasRect = useHousePlanStore((state) => state.setCanvasRect);

  useDebouncedEffect(
    () => {
      setValidationIssues(validateHousePlan(rooms, canvas));
    },
    120,
    [rooms, canvas, setValidationIssues],
  );

  const roomTypeCount = useMemo(() => {
    return rooms.reduce<Record<string, number>>((accumulator, room) => {
      accumulator[room.type] = (accumulator[room.type] ?? 0) + 1;
      return accumulator;
    }, {});
  }, [rooms]);

  const handleRectChange = useCallback(
    (rect: CanvasScreenRect | null) => {
      setCanvasRect(rect);
    },
    [setCanvasRect],
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const type = event.active.data.current?.roomType as RoomType | undefined;
    if (!type || event.over?.id !== 'plan-canvas-dropzone') {
      return;
    }

    const canvasRect = useHousePlanStore.getState().canvasRect;
    if (!canvasRect) {
      return;
    }

    const translatedRect = event.active.rect.current.translated;
    if (!translatedRect) {
      return;
    }

    const basePoint = clientToCanvasPoint(
      {
        x: translatedRect.left + translatedRect.width / 2,
        y: translatedRect.top + translatedRect.height / 2,
      },
      canvasRect,
      canvas.scale,
      canvas.offsetX,
      canvas.offsetY,
    );
    const preset = ROOM_DEFAULTS[type];
    const nextRoom = createRoom(
      type,
      {
        x: snapToGrid(basePoint.x - preset.width / 2, canvas.gridSize),
        y: snapToGrid(basePoint.y - preset.height / 2, canvas.gridSize),
      },
      (roomTypeCount[type] ?? 0) + 1,
    );

    const attachedRoom =
      rooms.length === 0
        ? nextRoom
        : {
            ...nextRoom,
            ...getNearestAttachedPosition(nextRoom, rooms, canvas.gridSize),
          };

    const clampedRoom = {
      ...attachedRoom,
      ...clampRoomToBounds(attachedRoom, canvas.width, canvas.height),
    };

    addRoom(clampedRoom);
  };

  const handleAddRoom = (type: RoomType) => {
    const preset = ROOM_DEFAULTS[type];
    const baseRoom = createRoom(
      type,
      rooms.length === 0
        ? {
            x: snapToGrid((canvas.width - preset.width) / 2, canvas.gridSize),
            y: snapToGrid((canvas.height - preset.height) / 2, canvas.gridSize),
          }
        : {
            x: snapToGrid(canvas.width / 2 - preset.width / 2, canvas.gridSize),
            y: snapToGrid(canvas.height / 2 - preset.height / 2, canvas.gridSize),
          },
      (roomTypeCount[type] ?? 0) + 1,
    );

    const attachedRoom =
      rooms.length === 0
        ? baseRoom
        : {
            ...baseRoom,
            ...getNearestAttachedPosition(baseRoom, rooms, canvas.gridSize),
          };

    addRoom({
      ...attachedRoom,
      ...clampRoomToBounds(attachedRoom, canvas.width, canvas.height),
    });
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="app-shell">
        <Toolbar />
        <div className="workspace">
          <aside className="workspace__side">
            <div className="stack">
              <RoomPalette onAdd={handleAddRoom} />
              <ValidationPanel />
            </div>
          </aside>
          <main className="workspace__main">
            <PlanCanvas onRectChange={handleRectChange} />
          </main>
          <aside className="workspace__side">
            <InspectorPanel />
          </aside>
        </div>
      </div>
    </DndContext>
  );
}
