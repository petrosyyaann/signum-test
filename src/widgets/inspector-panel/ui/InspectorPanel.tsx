import { ChangeEvent } from 'react';
import {
  OPENING_SIDE_LABELS,
  OPENING_SIDES,
  OPENING_TYPE_LABELS,
  OPENING_TYPES,
} from '@entities/opening/model/constants';
import { createOpening } from '@entities/opening/model/utils';
import {
  ROOM_PRESET_SHAPES,
  ROOM_SHAPE_LABELS,
  ROOM_TYPE_LABELS,
  ROOM_TYPES,
} from '@entities/room/model/constants';
import {
  useSelectedOpening,
  useSelectedRoom,
} from '@entities/house-plan/model/selectors';
import { useHousePlanStore } from '@entities/house-plan/model/store';
import { Button } from '@shared/ui/Button/Button';
import { Input } from '@shared/ui/Input/Input';
import { Panel } from '@shared/ui/Panel/Panel';

function handleNumberChange(event: ChangeEvent<HTMLInputElement>, onValue: (value: number) => void) {
  onValue(Number(event.target.value));
}

export function InspectorPanel() {
  const selectedRoom = useSelectedRoom();
  const selectedOpening = useSelectedOpening();
  const updateRoom = useHousePlanStore((state) => state.updateRoom);
  const addOpening = useHousePlanStore((state) => state.addOpening);
  const updateOpening = useHousePlanStore((state) => state.updateOpening);
  const deleteOpening = useHousePlanStore((state) => state.deleteOpening);
  const deleteRoom = useHousePlanStore((state) => state.deleteRoom);
  const duplicateRoom = useHousePlanStore((state) => state.duplicateRoom);

  if (selectedOpening && selectedRoom) {
    return (
      <Panel title="Инспектор проема">
        <label className="field">
          <span className="field__label">Тип проема</span>
          <select
            className="input"
            value={selectedOpening.type}
            onChange={(event) =>
              updateOpening(selectedOpening.id, {
                type: event.target.value as typeof selectedOpening.type,
              })
            }
          >
            {OPENING_TYPES.map((type) => (
              <option key={type} value={type}>
                {OPENING_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Стена</span>
          <select
            className="input"
            value={selectedOpening.side}
            onChange={(event) =>
              updateOpening(selectedOpening.id, {
                side: event.target.value as typeof selectedOpening.side,
              })
            }
          >
            {OPENING_SIDES.map((side) => (
              <option key={side} value={side}>
                {OPENING_SIDE_LABELS[side]}
              </option>
            ))}
          </select>
        </label>

        <div className="layout-grid">
          <Input
            label="Смещение"
            type="number"
            value={selectedOpening.offset}
            onChange={(event) =>
              handleNumberChange(event, (offset) => updateOpening(selectedOpening.id, { offset }))
            }
          />
          <Input
            label="Ширина"
            type="number"
            value={selectedOpening.width}
            onChange={(event) =>
              handleNumberChange(event, (width) => updateOpening(selectedOpening.id, { width }))
            }
          />
        </div>

        <p className="empty-state">Комната: {selectedRoom.name}</p>

        <div className="toolbar">
          <Button tone="danger" onClick={() => deleteOpening(selectedOpening.id)}>
            Удалить проем
          </Button>
        </div>
      </Panel>
    );
  }

  if (!selectedRoom) {
    return (
      <Panel title="Инспектор">
        <p className="empty-state">
          Выберите комнату на канвасе, чтобы менять свойства, размер и положение.
        </p>
      </Panel>
    );
  }

  return (
    <Panel title="Инспектор комнаты">
      <Input
        label="Название"
        value={selectedRoom.name}
        onChange={(event) => updateRoom(selectedRoom.id, { name: event.target.value })}
      />

      <label className="field">
        <span className="field__label">Тип комнаты</span>
        <select
          className="input"
          value={selectedRoom.type}
          onChange={(event) =>
            updateRoom(selectedRoom.id, {
              type: event.target.value as typeof selectedRoom.type,
            })
          }
        >
          {ROOM_TYPES.map((type) => (
            <option key={type} value={type}>
              {ROOM_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Форма</span>
        <select
          className="input"
          value={selectedRoom.shape}
          onChange={(event) =>
            updateRoom(selectedRoom.id, {
              shape: event.target.value as typeof selectedRoom.shape,
            })
          }
        >
          {ROOM_PRESET_SHAPES.map((shape) => (
            <option key={shape} value={shape}>
              {ROOM_SHAPE_LABELS[shape]}
            </option>
          ))}
        </select>
      </label>

      <div className="layout-grid">
        <Input
          label="X"
          type="number"
          value={selectedRoom.x}
          onChange={(event) => handleNumberChange(event, (x) => updateRoom(selectedRoom.id, { x }))}
        />
        <Input
          label="Y"
          type="number"
          value={selectedRoom.y}
          onChange={(event) => handleNumberChange(event, (y) => updateRoom(selectedRoom.id, { y }))}
        />
        <Input
          label="Ширина"
          type="number"
          value={selectedRoom.width}
          onChange={(event) =>
            handleNumberChange(event, (width) => updateRoom(selectedRoom.id, { width }))
          }
        />
        <Input
          label="Высота"
          type="number"
          value={selectedRoom.height}
          onChange={(event) =>
            handleNumberChange(event, (height) => updateRoom(selectedRoom.id, { height }))
          }
        />
      </div>

      <label className="field">
        <span className="field__label">Поворот</span>
        <select
          className="input"
          value={selectedRoom.rotation}
          onChange={(event) =>
            updateRoom(selectedRoom.id, {
              rotation: Number(event.target.value) as 0 | 90 | 180 | 270,
            })
          }
        >
          {[0, 90, 180, 270].map((rotation) => (
            <option key={rotation} value={rotation}>
              {rotation}°
            </option>
          ))}
        </select>
      </label>

      <div className="toolbar">
        <Button onClick={() => addOpening(createOpening(selectedRoom, 'door'))}>Добавить дверь</Button>
        <Button onClick={() => addOpening(createOpening(selectedRoom, 'window'))}>
          Добавить окно
        </Button>
      </div>

      <div className="toolbar">
        <Button onClick={() => duplicateRoom(selectedRoom.id)}>Дублировать</Button>
        <Button tone="danger" onClick={() => deleteRoom(selectedRoom.id)}>
          Удалить
        </Button>
      </div>
    </Panel>
  );
}
