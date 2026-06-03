import Konva from 'konva';
import { Group, Line, Text } from 'react-konva';
import { ValidationIssue } from '@entities/house-plan/model/types';
import { Room } from '@entities/room/model/types';
import {
  getRoomDisplayName,
  getRoomLocalPoints,
  getRotatedDimensions,
} from '@entities/room/model/utils';

interface RoomShapeProps {
  room: Room;
  isSelected: boolean;
  issues: ValidationIssue[];
  onSelect: () => void;
  onDragStart: () => void;
  onDragMove: (x: number, y: number, node: Konva.Group) => void;
  onDragEnd: (x: number, y: number, node: Konva.Group) => void;
}

export function RoomShape({
  room,
  isSelected,
  issues,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
}: RoomShapeProps) {
  const { width, height } = getRotatedDimensions(room);
  const hasError = issues.some((issue) => issue.severity === 'error');
  const stroke = hasError ? '#cf513d' : isSelected ? '#183b5b' : '#1e3348';
  const flatPoints = getRoomLocalPoints(room).flatMap((point) => [point.x, point.y]);
  const labelFontSize = Math.max(12, Math.min(18, width / 12));
  const dimensionColor = hasError ? '#cf513d' : '#55687f';

  return (
    <Group
      id={`room-${room.id}`}
      x={room.x}
      y={room.y}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragStart={onDragStart}
      onDragMove={(event) => {
        onDragMove(event.target.x(), event.target.y(), event.target as Konva.Group);
      }}
      onDragEnd={(event) => {
        onDragEnd(event.target.x(), event.target.y(), event.target as Konva.Group);
      }}
    >
      <Group id={`room-body-${room.id}`}>
        <Line
          points={flatPoints}
          closed
          fill="#ffffff"
          stroke={stroke}
          strokeWidth={isSelected ? 3 : 2}
        />

        <Text
          x={12}
          y={Math.max(12, height / 2 - 12)}
          width={Math.max(40, width - 24)}
          height={24}
          wrap="none"
          ellipsis
          align="center"
          text={getRoomDisplayName(room)}
          fill="#10213a"
          fontStyle="700"
          fontSize={labelFontSize}
        />
      </Group>

      <Line points={[0, -22, 0, -8]} stroke={dimensionColor} strokeWidth={1} listening={false} />
      <Line
        points={[width, -22, width, -8]}
        stroke={dimensionColor}
        strokeWidth={1}
        listening={false}
      />
      <Line points={[0, -16, width, -16]} stroke={dimensionColor} strokeWidth={1} listening={false} />
      <Text
        x={0}
        y={-34}
        width={width}
        align="center"
        text={`${Math.round(width)}`}
        fill={dimensionColor}
        fontSize={12}
        listening={false}
      />

      <Line points={[-22, 0, -8, 0]} stroke={dimensionColor} strokeWidth={1} listening={false} />
      <Line
        points={[-22, height, -8, height]}
        stroke={dimensionColor}
        strokeWidth={1}
        listening={false}
      />
      <Line points={[-16, 0, -16, height]} stroke={dimensionColor} strokeWidth={1} listening={false} />
      <Text
        x={-52}
        y={height / 2 + 20}
        width={height}
        rotation={-90}
        align="center"
        text={`${Math.round(height)}`}
        fill={dimensionColor}
        fontSize={12}
        listening={false}
      />
    </Group>
  );
}
