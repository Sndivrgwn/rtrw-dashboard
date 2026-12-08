export type PillarSlice = {
    pillar: string;
    label: string;
    count: number;
};

export type WeeklyConsistencyPoint = {
    label: string;
    actual: number;
    target: number;
};

const PILLAR_COLORS: Record<string, string> = {
    devlog: '#2563EB',
    portfolio: '#0EA5E9',
    education: '#10B981',
    studio: '#F59E0B',
};

export function MiniSparkline({
    values,
    color = '#2563EB',
}: {
    values: number[];
    color?: string;
}) {
    const safeValues = values.length >= 2 ? values : [0, ...values, 0];
    const max = Math.max(...safeValues, 1);
    const width = 88;
    const height = 32;
    const padding = 3;

    const points = safeValues
        .map((val, idx) => {
            const x =
                padding +
                (idx / (safeValues.length - 1)) * (width - padding * 2);
            const y =
                height -
                padding -
                (val / max) * (height - padding * 2);

            return `${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(' ');

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            fill="none"
            className="overflow-visible"
            aria-hidden="true"
        >
            <polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function PillarDonutChart({ data }: { data: PillarSlice[] }) {
    const total = data.reduce((sum, item) => sum + item.count, 0);
    const radius = 54;
    const strokeWidth = 14;
    const circumference = 2 * Math.PI * radius;

    let cumulative = 0;

    return (
        <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex size-36 shrink-0 items-center justify-center">
                <svg
                    viewBox="0 0 140 140"
                    className="size-full -rotate-90"
                    role="img"
                    aria-label="Distribusi Pilar Konten IG"
                >
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={strokeWidth}
                        className="text-muted"
                    />
                    {total > 0 &&
                        data.map((slice) => {
                            if (slice.count === 0) {
                                return null;
                            }

                            const fraction = slice.count / total;
                            const segmentLength = fraction * circumference;
                            const dashOffset = -cumulative * circumference;
                            cumulative += fraction;

                            return (
                                <circle
                                    key={slice.pillar}
                                    cx="70"
                                    cy="70"
                                    r={radius}
                                    fill="none"
                                    stroke={
                                        PILLAR_COLORS[slice.pillar] ?? '#2563EB'
                                    }
                                    strokeWidth={strokeWidth}
                                    strokeDasharray={`${segmentLength} ${circumference}`}
                                    strokeDashoffset={dashOffset}
                                    strokeLinecap="butt"
                                />
                            );
                        })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-bold text-foreground tabular-nums">
                        {total}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                        Konten
                    </span>
                </div>
            </div>

            <div className="flex w-full flex-1 flex-col gap-2.5">
                {data.map((slice) => {
                    const percent =
                        total > 0
                            ? Math.round((slice.count / total) * 100)
                            : 0;

                    return (
                        <div
                            key={slice.pillar}
                            className="flex items-center justify-between gap-3 text-xs"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className="size-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor:
                                            PILLAR_COLORS[slice.pillar] ??
                                            '#2563EB',
                                    }}
                                />
                                <span className="font-medium text-foreground">
                                    {slice.label}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 tabular-nums">
                                <span className="font-semibold text-foreground">
                                    {slice.count}
                                </span>
                                <span className="w-9 text-right text-muted-foreground">
                                    {percent}%
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function WeeklyConsistencyChart({
    data,
}: {
    data: WeeklyConsistencyPoint[];
}) {
    const width = 440;
    const height = 165;
    const padX = 28;
    const padTop = 18;
    const padBottom = 28;
    const chartWidth = width - padX * 2;
    const chartHeight = height - padTop - padBottom;

    const maxVal = Math.max(
        ...data.map((d) => Math.max(d.actual, d.target)),
        4,
    );

    const getX = (index: number) =>
        padX + (index / Math.max(data.length - 1, 1)) * chartWidth;
    const getY = (val: number) =>
        padTop + chartHeight - (val / maxVal) * chartHeight;

    const linePath = data
        .map(
            (point, idx) =>
                `${idx === 0 ? 'M' : 'L'} ${getX(idx).toFixed(1)} ${getY(point.actual).toFixed(1)}`,
        )
        .join(' ');

    const areaPath =
        data.length > 0
            ? `${linePath} L ${getX(data.length - 1).toFixed(1)} ${(padTop + chartHeight).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + chartHeight).toFixed(1)} Z`
            : '';

    const targetY = getY(data[0]?.target ?? 3);

    return (
        <div className="w-full">
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-44 w-full overflow-visible"
                role="img"
                aria-label="Konsistensi Publikasi Mingguan vs Target"
            >
                <defs>
                    <linearGradient
                        id="rtrwAreaGrad"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                    >
                        <stop
                            offset="0%"
                            stopColor="#2563EB"
                            stopOpacity="0.22"
                        />
                        <stop
                            offset="100%"
                            stopColor="#2563EB"
                            stopOpacity="0.0"
                        />
                    </linearGradient>
                </defs>

                {/* Horizontal Guide Lines */}
                {[0, 0.5, 1].map((ratio) => {
                    const y = padTop + chartHeight * ratio;
                    return (
                        <line
                            key={ratio}
                            x1={padX}
                            y1={y}
                            x2={width - padX}
                            y2={y}
                            stroke="currentColor"
                            strokeWidth="1"
                            className="text-border"
                        />
                    );
                })}

                {/* Weekly Target Dashed Line */}
                <line
                    x1={padX}
                    y1={targetY}
                    x2={width - padX}
                    y2={targetY}
                    stroke="#94A3B8"
                    strokeWidth="1.25"
                    strokeDasharray="4 4"
                />
                <text
                    x={width - padX}
                    y={targetY - 5}
                    textAnchor="end"
                    className="fill-muted-foreground text-[10px]"
                >
                    Target ({data[0]?.target ?? 3}/mg)
                </text>

                {/* Soft Area + Smooth Line */}
                {areaPath && <path d={areaPath} fill="url(#rtrwAreaGrad)" />}
                {linePath && (
                    <path
                        d={linePath}
                        fill="none"
                        stroke="#2563EB"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                )}

                {/* Data Points & X-Axis Labels */}
                {data.map((point, idx) => {
                    const cx = getX(idx);
                    const cy = getY(point.actual);

                    return (
                        <g key={point.label}>
                            <circle
                                cx={cx}
                                cy={cy}
                                r="3.5"
                                fill="#FFFFFF"
                                stroke="#2563EB"
                                strokeWidth="2"
                            />
                            <text
                                x={cx}
                                y={cy - 8}
                                textAnchor="middle"
                                className="fill-foreground text-[10px] font-semibold"
                            >
                                {point.actual}
                            </text>
                            <text
                                x={cx}
                                y={height - 6}
                                textAnchor="middle"
                                className="fill-muted-foreground text-[10px]"
                            >
                                {point.label}
                            </text>
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}
