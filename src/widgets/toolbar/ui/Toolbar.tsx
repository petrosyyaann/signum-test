import { useStore } from 'zustand';
import { HousePlan } from '@entities/house-plan/model/types';
import { useHousePlanStore } from '@entities/house-plan/model/store';
import { usePlanTransport } from '@features/export-plan/model/usePlanTransport';
import { Button } from '@shared/ui/Button/Button';
import { Input } from '@shared/ui/Input/Input';
import { Panel } from '@shared/ui/Panel/Panel';

function isHousePlan(value: unknown): value is HousePlan {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<HousePlan>;
  return Array.isArray(candidate.rooms) && Boolean(candidate.canvas);
}

export function Toolbar() {
  const clearPlan = useHousePlanStore((state) => state.clearPlan);
  const zoomIn = useHousePlanStore((state) => state.zoomIn);
  const zoomOut = useHousePlanStore((state) => state.zoomOut);
  const resetView = useHousePlanStore((state) => state.resetView);
  const {
    exportPlan,
    importPlan,
    importPayload,
    setImportPayload,
    isTransportOpen,
    setTransportOpen,
    exportPayload,
  } = usePlanTransport();
  const canUndo = useStore(useHousePlanStore.temporal, (state) => state.pastStates.length > 0);
  const canRedo = useStore(useHousePlanStore.temporal, (state) => state.futureStates.length > 0);

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importPayload) as unknown;
      if (!isHousePlan(parsed)) {
        throw new Error('Invalid plan shape');
      }
      importPlan(parsed);
    } catch {
      window.alert('Не удалось импортировать JSON плана.');
    }
  };

  return (
    <Panel title="Панель действий">
      <div className="toolbar">
        <div className="toolbar__group">
          <Button onClick={() => useHousePlanStore.getState().undo()} disabled={!canUndo}>
            Undo
          </Button>
          <Button onClick={() => useHousePlanStore.getState().redo()} disabled={!canRedo}>
            Redo
          </Button>
          <Button onClick={clearPlan}>Clear</Button>
        </div>
        <div className="toolbar__group">
          <Button onClick={() => exportPlan()} tone="primary">
            Export JSON
          </Button>
          <Button onClick={() => setTransportOpen(!isTransportOpen)}>Import JSON</Button>
        </div>
        <div className="toolbar__spacer" />
        <div className="toolbar__group">
          <Button onClick={zoomIn}>Zoom In</Button>
          <Button onClick={zoomOut}>Zoom Out</Button>
          <Button onClick={resetView}>Reset View</Button>
        </div>
      </div>

      {isTransportOpen ? (
        <>
          <Input
            label="JSON плана"
            multiline
            value={importPayload || exportPayload}
            onChange={(event) => setImportPayload(event.target.value)}
          />
          <div className="toolbar">
            <Button tone="primary" onClick={handleImport}>
              Применить импорт
            </Button>
            <Button
              onClick={() => {
                void navigator.clipboard.writeText(importPayload || exportPayload);
              }}
            >
              Скопировать JSON
            </Button>
            <Button onClick={() => setTransportOpen(false)}>Закрыть</Button>
          </div>
        </>
      ) : null}
    </Panel>
  );
}
