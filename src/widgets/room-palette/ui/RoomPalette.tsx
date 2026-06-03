import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { ROOM_DEFAULTS, ROOM_TYPE_LABELS, ROOM_TYPES } from '@entities/room/model/constants';
import { RoomType } from '@entities/room/model/types';
import { Panel } from '@shared/ui/Panel/Panel';

function RoomPaletteItem({ type, onAdd }: { type: RoomType; onAdd: (type: RoomType) => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: { roomType: type },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className="room-card"
      data-dragging={isDragging}
      style={{
        transform: CSS.Translate.toString(transform),
        borderColor: `${ROOM_DEFAULTS[type].color}55`,
      }}
      onClick={() => onAdd(type)}
      {...listeners}
      {...attributes}
    >
      <h3 className="room-card__title">{ROOM_TYPE_LABELS[type]}</h3>
      <span className="room-card__meta">
        {ROOM_DEFAULTS[type].width} x {ROOM_DEFAULTS[type].height}
      </span>
    </button>
  );
}

export function RoomPalette({ onAdd }: { onAdd: (type: RoomType) => void }) {
  return (
    <Panel title="Палитра комнат">
      <p className="empty-state">
        Нажмите на тип комнаты или перетащите его на рабочую область.
      </p>
      {ROOM_TYPES.map((type) => (
        <RoomPaletteItem key={type} type={type} onAdd={onAdd} />
      ))}
    </Panel>
  );
}
