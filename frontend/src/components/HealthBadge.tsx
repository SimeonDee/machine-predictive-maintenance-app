interface HealthBadgeProps {
    status: string;
    size?: 'sm' | 'md' | 'lg';
}

const colorMap: Record<string, string> = {
    Healthy: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    Warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const dotMap: Record<string, string> = {
    Healthy: 'bg-emerald-400',
    Warning: 'bg-amber-400',
    Critical: 'bg-red-400',
};

const sizeMap = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
};

export default function HealthBadge({ status, size = 'md' }: HealthBadgeProps) {
    const colors = colorMap[status] || 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    const dot = dotMap[status] || 'bg-slate-400';

    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${colors} ${sizeMap[size]}`}>
            <span className={`inline-block w-2 h-2 rounded-full ${dot}`} />
            {status}
        </span>
    );
}
