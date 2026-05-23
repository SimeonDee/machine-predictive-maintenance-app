interface GaugeChartProps {
    value: number;
    max: number;
    label: string;
    unit?: string;
    size?: number;
}

export default function GaugeChart({ value, max, label, unit = 'cycles', size = 200 }: GaugeChartProps) {
    const percentage = Math.min((value / max) * 100, 100);
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const circumference = Math.PI * radius; // semi-circle
    const offset = circumference - (percentage / 100) * circumference;

    const getColor = () => {
        if (percentage > 60) return '#22c55e';
        if (percentage > 30) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div className="flex flex-col items-center">
            <svg width={size} height={size / 2 + 20} viewBox={`0 0 ${size} ${size / 2 + 20}`}>
                {/* Background arc */}
                <path
                    d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
                    fill="none"
                    stroke="var(--gauge-track)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />
                {/* Value arc */}
                <path
                    d={`M ${strokeWidth / 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - strokeWidth / 2} ${size / 2}`}
                    fill="none"
                    stroke={getColor()}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="transition-all duration-1000 ease-out"
                />
                {/* Value text */}
                <text x={size / 2} y={size / 2 - 10} textAnchor="middle" className="fill-slate-900 dark:fill-white text-3xl font-bold" fontSize="28">
                    {Math.round(value)}
                </text>
                <text x={size / 2} y={size / 2 + 12} textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-sm" fontSize="12">
                    {unit}
                </text>
            </svg>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 font-medium">{label}</p>
        </div>
    );
}
