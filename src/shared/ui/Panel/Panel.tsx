import { PropsWithChildren, ReactNode } from 'react';

interface PanelProps extends PropsWithChildren {
  title: string;
  headerSlot?: ReactNode;
  className?: string;
}

export function Panel({ title, headerSlot, className, children }: PanelProps) {
  return (
    <section className={['panel', className].filter(Boolean).join(' ')}>
      <div style={{ padding: 16 }}>
        <div className="panel__header">
          <h2 className="panel__title">{title}</h2>
          {headerSlot}
        </div>
        <div className="panel__body">{children}</div>
      </div>
    </section>
  );
}
