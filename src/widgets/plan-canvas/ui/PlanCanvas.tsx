import { useEffect, useMemo, useRef, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import Konva from 'konva';
import { Layer, Line, Rect, Stage, Transformer } from 'react-konva';
import {
  getOpeningAllowedRanges,
  getWallCenterOffset,
  moveOpeningAlongWall,
  resolveOpeningPlacement,
  resizeOpeningFromEnd,
  resizeOpeningFromStart,
} from '@entities/opening/model/utils';
import { OpeningShape } from '@entities/opening/ui/OpeningShape';
import { RoomShape } from '@entities/room/ui/RoomShape';
import {
  useCanvasState,
  useOpenings,
  useSelectedOpeningId,
  useRooms,
  useSelectedRoomId,
  useValidationIssues,
} from '@entities/house-plan/model/selectors';
import { useHousePlanStore } from '@entities/house-plan/model/store';
import { CanvasScreenRect } from '@entities/house-plan/model/types';
import { Room } from '@entities/room/model/types';
import {
  clampRoomToBounds,
  getNearestAttachedPosition,
  snapRoomToNeighbors,
  snapToGrid,
} from '@shared/lib/geometry/snap';
import { Panel } from '@shared/ui/Panel/Panel';

interface PlanCanvasProps {
  onRectChange: (rect: CanvasScreenRect | null) => void;
}

export function PlanCanvas({ onRectChange }: PlanCanvasProps) {
  const rooms = useRooms();
  const openings = useOpenings();
  const selectedRoomId = useSelectedRoomId();
  const selectedOpeningId = useSelectedOpeningId();
  const canvas = useCanvasState();
  const issues = useValidationIssues();
  const selectRoom = useHousePlanStore((state) => state.selectRoom);
  const selectOpening = useHousePlanStore((state) => state.selectOpening);
  const updateOpening = useHousePlanStore((state) => state.updateOpening);
  const moveRoom = useHousePlanStore((state) => state.moveRoom);
  const resizeRoom = useHousePlanStore((state) => state.resizeRoom);
  const setCanvasTransform = useHousePlanStore((state) => state.setCanvasTransform);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const didInitializeViewRef = useRef(false);
  const [dragPreview, setDragPreview] = useState<Record<string, { x: number; y: number }>>({});
  const [viewportSize, setViewportSize] = useState({ width: 900, height: 640 });
  const { isOver, setNodeRef } = useDroppable({ id: 'plan-canvas-dropzone' });

  useEffect(() => {
    const selectedNode = selectedRoomId
      ? stageRef.current?.findOne<Konva.Group>(`#room-body-${selectedRoomId}`)
      : null;
    if (!transformerRef.current) {
      return;
    }
    transformerRef.current.nodes(selectedNode ? [selectedNode] : []);
    transformerRef.current.getLayer()?.batchDraw();
  }, [selectedRoomId, rooms]);

  useEffect(() => {
    if (didInitializeViewRef.current || viewportSize.width <= 0 || viewportSize.height <= 0) {
      return;
    }

    const fitScale = Math.min(
      (viewportSize.width - 64) / canvas.width,
      (viewportSize.height - 64) / canvas.height,
      1,
    );
    const scale = Number(Math.max(0.2, fitScale).toFixed(3));
    const offsetX = Math.round((viewportSize.width - canvas.width * scale) / 2);
    const offsetY = Math.round((viewportSize.height - canvas.height * scale) / 2);

    setCanvasTransform(offsetX, offsetY, scale);
    didInitializeViewRef.current = true;
  }, [canvas.height, canvas.width, setCanvasTransform, viewportSize.height, viewportSize.width]);

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) {
      return;
    }

    const updateRect = () => {
      const rect = element.getBoundingClientRect();
      setViewportSize({
        width: rect.width || 900,
        height: rect.height || 640,
      });
      onRectChange({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    };

    updateRect();
    const observer = new ResizeObserver(updateRect);
    observer.observe(element);
    window.addEventListener('scroll', updateRect, true);
    window.addEventListener('resize', updateRect);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateRect, true);
      window.removeEventListener('resize', updateRect);
      onRectChange(null);
    };
  }, [onRectChange]);

  const gridLines = useMemo(() => {
    const lines: number[][] = [];

    for (let x = 0; x <= canvas.width; x += canvas.gridSize) {
      lines.push([x, 0, x, canvas.height]);
    }

    for (let y = 0; y <= canvas.height; y += canvas.gridSize) {
      lines.push([0, y, canvas.width, y]);
    }

    return lines;
  }, [canvas.gridSize, canvas.height, canvas.width]);

  const roomMap = useMemo(
    () => new Map(rooms.map((room) => [room.id, room] as const)),
    [rooms],
  );

  const issueMap = useMemo(() => {
    const map = new Map<string, typeof issues>();
    for (const issue of issues) {
      for (const roomId of issue.roomIds) {
        const current = map.get(roomId) ?? [];
        current.push(issue);
        map.set(roomId, current);
      }
    }
    return map;
  }, [issues]);

  const wrapperCallback = (node: HTMLDivElement | null) => {
    wrapperRef.current = node;
    setNodeRef(node);
  };

  const resolveRoomPosition = (room: Room, x: number, y: number) => {
    const snapped =
      rooms.length > 1
        ? getNearestAttachedPosition({ ...room, x, y }, rooms, canvas.gridSize)
        : snapRoomToNeighbors({ ...room, x, y }, rooms, 10, canvas.gridSize);

    return clampRoomToBounds(
      { ...room, x: snapped.x, y: snapped.y },
      canvas.width,
      canvas.height,
    );
  };

  const handleDragMove = (room: Room, x: number, y: number, node: Konva.Group) => {
    const clamped = resolveRoomPosition(room, x, y);
    node.position(clamped);
    setDragPreview((current) => ({
      ...current,
      [room.id]: clamped,
    }));
  };

  const handleDragEnd = (room: Room, x: number, y: number, node: Konva.Group) => {
    const clamped = resolveRoomPosition(room, x, y);
    node.position(clamped);
    const nextPosition =
      rooms.length > 1 &&
      clamped.x === room.x &&
      clamped.y === room.y
        ? { x: room.x, y: room.y }
        : clamped;
    moveRoom(room.id, nextPosition.x, nextPosition.y);
    setDragPreview((current) => {
      const next = { ...current };
      delete next[room.id];
      return next;
    });
  };

  const handleTransformEnd = () => {
    const selectedNode = stageRef.current?.findOne<Konva.Group>(`#room-body-${selectedRoomId}`);
    if (!selectedNode || !selectedRoomId) {
      return;
    }

    const room = rooms.find((entry) => entry.id === selectedRoomId);
    if (!room) {
      return;
    }

    const scaleX = selectedNode.scaleX();
    const scaleY = selectedNode.scaleY();
    const nextWidth = Math.max(canvas.gridSize, snapToGrid(room.width * scaleX, canvas.gridSize));
    const nextHeight = Math.max(canvas.gridSize, snapToGrid(room.height * scaleY, canvas.gridSize));
    const nextX = snapToGrid(room.x + selectedNode.x(), canvas.gridSize);
    const nextY = snapToGrid(room.y + selectedNode.y(), canvas.gridSize);
    const clamped = clampRoomToBounds(
      { ...room, x: nextX, y: nextY, width: nextWidth, height: nextHeight },
      canvas.width,
      canvas.height,
    );
    const attached =
      rooms.length > 1
        ? getNearestAttachedPosition(
            { ...room, x: clamped.x, y: clamped.y, width: nextWidth, height: nextHeight },
            rooms,
            canvas.gridSize,
          )
        : clamped;

    selectedNode.position({ x: 0, y: 0 });
    selectedNode.scaleX(1);
    selectedNode.scaleY(1);
    resizeRoom(room.id, nextWidth, nextHeight);
    moveRoom(room.id, attached.x, attached.y);
  };

  return (
    <Panel
      title="Рабочая область"
      className={['canvas-panel', isOver ? 'droppable-glow' : ''].join(' ')}
    >
      <div ref={wrapperCallback} className="canvas-stage">
        <Stage
          ref={stageRef}
          width={viewportSize.width}
          height={viewportSize.height}
          scaleX={canvas.scale}
          scaleY={canvas.scale}
          x={canvas.offsetX}
          y={canvas.offsetY}
          draggable
          onMouseDown={(event) => {
            if (event.target === event.target.getStage()) {
              selectRoom(null);
            }
          }}
          onWheel={(event) => {
            event.evt.preventDefault();
            const scaleBy = 1.05;
            const stage = event.target.getStage();
            if (!stage) {
              return;
            }
            const oldScale = canvas.scale;
            const pointer = stage.getPointerPosition();
            if (!pointer) {
              return;
            }
            const mousePointTo = {
              x: (pointer.x - canvas.offsetX) / oldScale,
              y: (pointer.y - canvas.offsetY) / oldScale,
            };
            const direction = event.evt.deltaY > 0 ? -1 : 1;
            const nextScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
            const boundedScale = Math.min(2.5, Math.max(0.2, nextScale));
            const nextOffsetX = pointer.x - mousePointTo.x * boundedScale;
            const nextOffsetY = pointer.y - mousePointTo.y * boundedScale;
            setCanvasTransform(nextOffsetX, nextOffsetY, Number(boundedScale.toFixed(3)));
          }}
          onDragEnd={(event) => {
            if (event.target === event.target.getStage()) {
              setCanvasTransform(event.target.x(), event.target.y(), canvas.scale);
            }
          }}
        >
          <Layer listening={false}>
            <Rect
              x={0}
              y={0}
              width={canvas.width}
              height={canvas.height}
              fill="#f7fbff"
              cornerRadius={24}
              stroke="rgba(24, 59, 91, 0.2)"
              strokeWidth={3}
            />
            {gridLines.map((points, index) => (
              <Line
                key={index}
                points={points}
                stroke="rgba(24, 59, 91, 0.08)"
                strokeWidth={1}
              />
            ))}
          </Layer>

          <Layer>
            {rooms.map((room) => {
              const roomIssues = issueMap.get(room.id) ?? [];
              const preview = dragPreview[room.id];
              const visualRoom = {
                ...room,
                x: preview?.x ?? room.x,
                y: preview?.y ?? room.y,
              };

              return (
                <RoomShape
                  key={room.id}
                  room={visualRoom}
                  isSelected={selectedRoomId === room.id}
                  issues={roomIssues}
                  onSelect={() => selectRoom(room.id)}
                  onDragStart={() => selectRoom(room.id)}
                  onDragMove={(x, y, node) => handleDragMove(room, x, y, node)}
                  onDragEnd={(x, y, node) => handleDragEnd(room, x, y, node)}
                />
              );
            })}
            {openings.map((opening) => {
              const room = roomMap.get(opening.roomId);
              if (!room) {
                return null;
              }

              return (
                <OpeningShape
                  key={opening.id}
                  opening={opening}
                  room={room}
                  isSelected={selectedOpeningId === opening.id}
                  allowedRanges={getOpeningAllowedRanges(opening, room, openings)}
                  centerOffset={getWallCenterOffset(room, opening.side, opening.width)}
                  onSelect={() => selectOpening(opening.id)}
                  onMove={(offset) => {
                    const nextOpening = moveOpeningAlongWall(opening, room, openings, offset);
                    updateOpening(opening.id, nextOpening);
                  }}
                  onResizeStartEdge={(value) => {
                    const nextOpening = resizeOpeningFromStart(opening, room, openings, value);
                    updateOpening(opening.id, resolveOpeningPlacement(nextOpening, room, openings));
                  }}
                  onResizeEndEdge={(value) => {
                    const nextOpening = resizeOpeningFromEnd(opening, room, openings, value);
                    updateOpening(opening.id, resolveOpeningPlacement(nextOpening, room, openings));
                  }}
                />
              );
            })}
            <Transformer
              ref={transformerRef}
              rotateEnabled={false}
              ignoreStroke
              enabledAnchors={[
                'top-left',
                'top-center',
                'top-right',
                'middle-left',
                'middle-right',
                'bottom-left',
                'bottom-center',
                'bottom-right',
              ]}
              boundBoxFunc={(oldBox, newBox) => ({
                ...newBox,
                width: Math.max(canvas.gridSize, newBox.width),
                height: Math.max(canvas.gridSize, newBox.height),
              })}
              onTransformEnd={handleTransformEnd}
            />
          </Layer>
        </Stage>
      </div>
      <div className="canvas-hint">
        Масштаб: {Math.round(canvas.scale * 100)}% • Поле: {canvas.width} x {canvas.height}
      </div>
    </Panel>
  );
}
