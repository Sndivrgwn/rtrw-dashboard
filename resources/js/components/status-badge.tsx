import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const statusBadgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium tracking-tight',
    {
        variants: {
            status: {
                idea: 'bg-status-draft-bg text-status-draft-fg',
                draft: 'bg-status-draft-bg text-status-draft-fg',
                review: 'bg-status-review-bg text-status-review-fg',
                scheduled: 'bg-status-scheduled-bg text-status-scheduled-fg',
                published: 'bg-status-published-bg text-status-published-fg',
                ready: 'bg-status-published-bg text-status-published-fg',
            },
        },
        defaultVariants: {
            status: 'draft',
        },
    },
);

const statusLabels: Record<NonNullable<StatusBadgeProps['status']>, string> = {
    idea: 'Idea',
    draft: 'Draft',
    review: 'In Review',
    scheduled: 'Scheduled',
    published: 'Published',
    ready: 'Ready',
};

export type StatusBadgeProps = HTMLAttributes<HTMLSpanElement> &
    VariantProps<typeof statusBadgeVariants> & {
        label?: string;
    };

export function StatusBadge({
    status = 'draft',
    label,
    className,
    ...props
}: StatusBadgeProps) {
    const resolvedStatus = status ?? 'draft';

    return (
        <span
            className={cn(
                statusBadgeVariants({ status: resolvedStatus }),
                className,
            )}
            {...props}
        >
            <span className="size-1.5 rounded-full bg-current opacity-80" />
            {label ?? statusLabels[resolvedStatus]}
        </span>
    );
}
