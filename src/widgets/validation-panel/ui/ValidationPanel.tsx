import { useValidationIssues } from '@entities/house-plan/model/selectors';
import { useHousePlanStore } from '@entities/house-plan/model/store';
import { Panel } from '@shared/ui/Panel/Panel';

export function ValidationPanel() {
  const issues = useValidationIssues();
  const selectRoom = useHousePlanStore((state) => state.selectRoom);

  return (
    <Panel title={`Проверки плана (${issues.length})`}>
      {issues.length === 0 ? (
        <p className="empty-state">Ошибок не найдено. Можно продолжать сборку плана.</p>
      ) : (
        <div className="issue-list">
          {issues.map((issue) => (
            <button
              key={issue.id}
              type="button"
              className="issue-item"
              data-severity={issue.severity}
              onClick={() => selectRoom(issue.roomIds[0] ?? null)}
            >
              <div className="issue-item__meta">
                <span className="badge" data-tone={issue.severity}>
                  {issue.severity === 'error' ? 'Ошибка' : 'Warning'}
                </span>
                <span>{issue.type}</span>
                <span>Комнаты: {issue.roomIds.length}</span>
              </div>
              <strong>{issue.message}</strong>
            </button>
          ))}
        </div>
      )}
    </Panel>
  );
}
