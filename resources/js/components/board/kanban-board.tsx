import { type DragEvent, type ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';

export type KanbanColumn<TStatus extends string> = {
    id: TStatus;
    header: ReactNode;
};

type Props<TItem, TStatus extends string> = {
    columns: Array<KanbanColumn<TStatus>>;
    items: TItem[];
    getItemId: (item: TItem) => string | number;
    getItemStatus: (item: TItem) => TStatus;
    onMoveItem: (item: TItem, targetStatus: TStatus) => void;
    renderCard: (item: TItem) => ReactNode;
    onCardClick?: (item: TItem) => void;
    emptyText?: string;
    gridClassName?: string;
    columnClassName?: string;
};

export function KanbanBoard<TItem, TStatus extends string>({
    columns,
    items,
    getItemId,
    getItemStatus,
    onMoveItem,
    renderCard,
    onCardClick,
    emptyText = 'Belum ada item',
    gridClassName,
    columnClassName,
}: Props<TItem, TStatus>) {
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<TStatus | null>(null);

    const handleDrop = (
        event: DragEvent<HTMLDivElement>,
        targetStatus: TStatus,
    ) => {
        event.preventDefault();
        setDragOverColumn(null);

        const transferredId = event.dataTransfer.getData('text/plain');
        const resolvedId = draggingId ?? (transferredId || null);

        setDraggingId(null);

        if (!resolvedId) {
            return;
        }

        const item = items.find(
            (candidate) => String(getItemId(candidate)) === resolvedId,
        );

        if (!item || getItemStatus(item) === targetStatus) {
            return;
        }

        onMoveItem(item, targetStatus);
    };

    return (
        <div
            className={cn(
                'flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 md:grid md:gap-4 md:overflow-visible md:pb-0',
                gridClassName ?? 'md:grid-cols-3',
            )}
        >
            {columns.map((column) => {
                const columnItems = items.filter(
                    (item) => getItemStatus(item) === column.id,
                );

                return (
                    <div
                        key={column.id}
                        onDragOver={(event) => {
                            event.preventDefault();
                            event.dataTransfer.dropEffect = 'move';
                            if (dragOverColumn !== column.id) {
                                setDragOverColumn(column.id);
                            }
                        }}
                        onDragLeave={(event) => {
                            if (
                                !event.currentTarget.contains(
                                    event.relatedTarget as Node | null,
                                )
                            ) {
                                setDragOverColumn((current) =>
                                    current === column.id ? null : current,
                                );
                            }
                        }}
                        onDrop={(event) => handleDrop(event, column.id)}
                        className={cn(
                            'flex min-h-[300px] w-[275px] shrink-0 snap-start flex-col rounded-xl border border-border bg-muted/40 p-3 transition-colors md:w-auto',
                            dragOverColumn === column.id &&
                                'border-primary bg-primary/5',
                            columnClassName,
                        )}
                    >
                        <div className="mb-3 flex items-center justify-between px-1">
                            {column.header}
                            <span className="text-xs font-semibold text-muted-foreground tabular-nums">
                                {columnItems.length}
                            </span>
                        </div>

                        <div className="flex flex-1 flex-col gap-2.5">
                            {columnItems.length === 0 ? (
                                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border/70 px-3 py-8 text-center text-xs text-muted-foreground">
                                    {emptyText}
                                </div>
                            ) : (
                                columnItems.map((item) => {
                                    const id = String(getItemId(item));

                                    return (
                                        <div
                                            key={id}
                                            draggable
                                            onDragStart={(event) => {
                                                event.dataTransfer.setData(
                                                    'text/plain',
                                                    id,
                                                );
                                                event.dataTransfer.effectAllowed =
                                                    'move';
                                                setDraggingId(id);
                                            }}
                                            onDragEnd={() => {
                                                setDraggingId(null);
                                                setDragOverColumn(null);
                                            }}
                                            onClick={
                                                onCardClick
                                                    ? () => onCardClick(item)
                                                    : undefined
                                            }
                                            role={
                                                onCardClick
                                                    ? 'button'
                                                    : undefined
                                            }
                                            tabIndex={
                                                onCardClick ? 0 : undefined
                                            }
                                            onKeyDown={
                                                onCardClick
                                                    ? (e) => {
                                                          if (
                                                              e.key === 'Enter'
                                                          ) {
                                                              onCardClick(item);
                                                          }
                                                      }
                                                    : undefined
                                            }
                                            className={cn(
                                                'cursor-grab rounded-xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-slate-300 active:cursor-grabbing dark:hover:border-slate-600',
                                                draggingId === id &&
                                                    'opacity-50',
                                            )}
                                        >
                                            {renderCard(item)}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
