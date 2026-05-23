import type { ReactNode } from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    subtitle?: string;
    color?: string;
}

export default function StatCard({ title, value, icon, subtitle, color = 'text-blue-400' }: StatCardProps) {
    return (
        <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 hover:border-slate-300 dark:hover:border-slate-600/50 transition-all duration-300 shadow-sm dark:shadow-none">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">{title}</p>
                    <p className={`text-3xl font-bold mt-1 ${color}`}>{value}</p>
                    {subtitle && <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">{subtitle}</p>}
                </div>
                <div className={`p-3 rounded-lg bg-slate-100 dark:bg-slate-700/50 ${color}`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
