import { Arc, Group, Line, Rect } from 'react-konva';
import { Opening } from '@entities/opening/model/types';
import { Room } from '@entities/room/model/types';
import { getRotatedDimensions } from '@entities/room/model/utils';

interface OpeningShapeProps {
  opening: Opening;
  room: Room;
  isSelected: boolean;
  allowedRanges: Array<{ start: number; end: number }>;
  centerOffset: number;
  onSelect: () => void;
  onMove: (offset: number) => void;
  onResizeStartEdge: (value: number) => void;
  onResizeEndEdge: (value: number) => void;
}

const HANDLE_SIZE = 12;

export function OpeningShape({
  opening,
  room,
  isSelected,
  allowedRanges,
  centerOffset,
  onSelect,
  onMove,
  onResizeStartEdge,
  onResizeEndEdge,
}: OpeningShapeProps) {
  const { width, height } = getRotatedDimensions(room);
  const stroke = isSelected ? '#1787ff' : opening.type === 'door' ? '#7d4b26' : '#1f6fb2';
  const coverStroke = '#ffffff';
  const coverWidth = 7;
  const wallWidth = 4;
  const rangeStroke = 'rgba(23, 135, 255, 0.28)';
  const centerStroke = 'rgba(23, 135, 255, 0.5)';
  const start = opening.offset;
  const end = opening.offset + opening.width;
  const handleFill = '#ffffff';

  const renderHorizontalRanges = () =>
    isSelected ? (
      <>
        {allowedRanges.map((range, index) => (
          <Line
            key={`hr-${index}`}
            points={[range.start, -24, range.end + opening.width, -24]}
            stroke={rangeStroke}
            strokeWidth={6}
            lineCap="round"
            listening={false}
          />
        ))}
        <Line
          points={[centerOffset, -30, centerOffset, 14]}
          stroke={centerStroke}
          dash={[6, 6]}
          strokeWidth={1}
          listening={false}
        />
      </>
    ) : null;

  const renderVerticalRanges = () =>
    isSelected ? (
      <>
        {allowedRanges.map((range, index) => (
          <Line
            key={`vr-${index}`}
            points={[-24, range.start, -24, range.end + opening.width]}
            stroke={rangeStroke}
            strokeWidth={6}
            lineCap="round"
            listening={false}
          />
        ))}
        <Line
          points={[-30, centerOffset, 14, centerOffset]}
          stroke={centerStroke}
          dash={[6, 6]}
          strokeWidth={1}
          listening={false}
        />
      </>
    ) : null;

  const renderHorizontalHandles = () =>
    isSelected ? (
      <>
        <Rect
          x={start - HANDLE_SIZE / 2}
          y={-HANDLE_SIZE / 2}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill={handleFill}
          stroke={stroke}
          strokeWidth={2}
          draggable
          dragBoundFunc={(position) => ({ x: position.x, y: -HANDLE_SIZE / 2 })}
          onDragMove={(event) => onResizeStartEdge(event.target.x() + HANDLE_SIZE / 2)}
          onDragEnd={(event) => onResizeStartEdge(event.target.x() + HANDLE_SIZE / 2)}
        />
        <Rect
          x={end - HANDLE_SIZE / 2}
          y={-HANDLE_SIZE / 2}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill={handleFill}
          stroke={stroke}
          strokeWidth={2}
          draggable
          dragBoundFunc={(position) => ({ x: position.x, y: -HANDLE_SIZE / 2 })}
          onDragMove={(event) => onResizeEndEdge(event.target.x() + HANDLE_SIZE / 2)}
          onDragEnd={(event) => onResizeEndEdge(event.target.x() + HANDLE_SIZE / 2)}
        />
      </>
    ) : null;

  const renderVerticalHandles = () =>
    isSelected ? (
      <>
        <Rect
          x={-HANDLE_SIZE / 2}
          y={start - HANDLE_SIZE / 2}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill={handleFill}
          stroke={stroke}
          strokeWidth={2}
          draggable
          dragBoundFunc={(position) => ({ x: -HANDLE_SIZE / 2, y: position.y })}
          onDragMove={(event) => onResizeStartEdge(event.target.y() + HANDLE_SIZE / 2)}
          onDragEnd={(event) => onResizeStartEdge(event.target.y() + HANDLE_SIZE / 2)}
        />
        <Rect
          x={-HANDLE_SIZE / 2}
          y={end - HANDLE_SIZE / 2}
          width={HANDLE_SIZE}
          height={HANDLE_SIZE}
          fill={handleFill}
          stroke={stroke}
          strokeWidth={2}
          draggable
          dragBoundFunc={(position) => ({ x: -HANDLE_SIZE / 2, y: position.y })}
          onDragMove={(event) => onResizeEndEdge(event.target.y() + HANDLE_SIZE / 2)}
          onDragEnd={(event) => onResizeEndEdge(event.target.y() + HANDLE_SIZE / 2)}
        />
      </>
    ) : null;

  if (opening.side === 'top') {
    return (
      <Group x={room.x} y={room.y} onClick={onSelect} onTap={onSelect}>
        {renderHorizontalRanges()}
        <Group
          x={start}
          draggable
          dragBoundFunc={(position) => ({ x: position.x, y: 0 })}
          onDragMove={(event) => onMove(event.target.x())}
          onDragEnd={(event) => onMove(event.target.x())}
        >
          <Line points={[0, 0, opening.width, 0]} stroke={coverStroke} strokeWidth={coverWidth} />
          {opening.type === 'window' ? (
            <>
              <Line points={[0, 0, opening.width, 0]} stroke={stroke} strokeWidth={wallWidth} />
              <Line points={[0, 10, opening.width, 10]} stroke={stroke} strokeWidth={2} />
            </>
          ) : (
            <>
              <Line points={[0, 0, 0, opening.width]} stroke={stroke} strokeWidth={2} />
              <Arc
                x={0}
                y={0}
                innerRadius={opening.width - 1}
                outerRadius={opening.width + 1}
                angle={90}
                rotation={0}
                stroke={stroke}
                strokeWidth={2}
              />
            </>
          )}
        </Group>
        {renderHorizontalHandles()}
      </Group>
    );
  }

  if (opening.side === 'bottom') {
    return (
      <Group x={room.x} y={room.y + height} onClick={onSelect} onTap={onSelect}>
        {renderHorizontalRanges()}
        <Group
          x={start}
          draggable
          dragBoundFunc={(position) => ({ x: position.x, y: 0 })}
          onDragMove={(event) => onMove(event.target.x())}
          onDragEnd={(event) => onMove(event.target.x())}
        >
          <Line points={[0, 0, opening.width, 0]} stroke={coverStroke} strokeWidth={coverWidth} />
          {opening.type === 'window' ? (
            <>
              <Line points={[0, 0, opening.width, 0]} stroke={stroke} strokeWidth={wallWidth} />
              <Line points={[0, -10, opening.width, -10]} stroke={stroke} strokeWidth={2} />
            </>
          ) : (
            <>
              <Line points={[0, 0, 0, -opening.width]} stroke={stroke} strokeWidth={2} />
              <Arc
                x={0}
                y={0}
                innerRadius={opening.width - 1}
                outerRadius={opening.width + 1}
                angle={90}
                rotation={270}
                stroke={stroke}
                strokeWidth={2}
              />
            </>
          )}
        </Group>
        {renderHorizontalHandles()}
      </Group>
    );
  }

  if (opening.side === 'left') {
    return (
      <Group x={room.x} y={room.y} onClick={onSelect} onTap={onSelect}>
        {renderVerticalRanges()}
        <Group
          y={start}
          draggable
          dragBoundFunc={(position) => ({ x: 0, y: position.y })}
          onDragMove={(event) => onMove(event.target.y())}
          onDragEnd={(event) => onMove(event.target.y())}
        >
          <Line points={[0, 0, 0, opening.width]} stroke={coverStroke} strokeWidth={coverWidth} />
          {opening.type === 'window' ? (
            <>
              <Line points={[0, 0, 0, opening.width]} stroke={stroke} strokeWidth={wallWidth} />
              <Line points={[10, 0, 10, opening.width]} stroke={stroke} strokeWidth={2} />
            </>
          ) : (
            <>
              <Line points={[0, 0, opening.width, 0]} stroke={stroke} strokeWidth={2} />
              <Arc
                x={0}
                y={0}
                innerRadius={opening.width - 1}
                outerRadius={opening.width + 1}
                angle={90}
                rotation={90}
                stroke={stroke}
                strokeWidth={2}
              />
            </>
          )}
        </Group>
        {renderVerticalHandles()}
      </Group>
    );
  }

  return (
    <Group x={room.x + width} y={room.y} onClick={onSelect} onTap={onSelect}>
      {renderVerticalRanges()}
      <Group
        y={start}
        draggable
        dragBoundFunc={(position) => ({ x: 0, y: position.y })}
        onDragMove={(event) => onMove(event.target.y())}
        onDragEnd={(event) => onMove(event.target.y())}
      >
        <Line points={[0, 0, 0, opening.width]} stroke={coverStroke} strokeWidth={coverWidth} />
        {opening.type === 'window' ? (
          <>
            <Line points={[0, 0, 0, opening.width]} stroke={stroke} strokeWidth={wallWidth} />
            <Line points={[-10, 0, -10, opening.width]} stroke={stroke} strokeWidth={2} />
          </>
        ) : (
          <>
            <Line points={[0, 0, -opening.width, 0]} stroke={stroke} strokeWidth={2} />
            <Arc
              x={0}
              y={0}
              innerRadius={opening.width - 1}
              outerRadius={opening.width + 1}
              angle={90}
              rotation={180}
              stroke={stroke}
              strokeWidth={2}
            />
          </>
        )}
      </Group>
      {renderVerticalHandles()}
    </Group>
  );
}
