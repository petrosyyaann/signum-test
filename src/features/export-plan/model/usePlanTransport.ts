import { useHousePlanStore } from '@entities/house-plan/model/store';

export function usePlanTransport() {
  const exportPlan = useHousePlanStore((state) => state.exportPlan);
  const importPlan = useHousePlanStore((state) => state.importPlan);
  const importPayload = useHousePlanStore((state) => state.importPayload);
  const setImportPayload = useHousePlanStore((state) => state.setImportPayload);
  const isTransportOpen = useHousePlanStore((state) => state.isTransportOpen);
  const setTransportOpen = useHousePlanStore((state) => state.setTransportOpen);
  const exportPayload = useHousePlanStore((state) => state.exportPayload);

  return {
    exportPlan,
    importPlan,
    importPayload,
    setImportPayload,
    isTransportOpen,
    setTransportOpen,
    exportPayload,
  };
}
