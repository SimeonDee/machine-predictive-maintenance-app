import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Clock, TrendingUp } from 'lucide-react';
import StatCard from '../components/StatCard';
import HealthBadge from '../components/HealthBadge';
import { getHistory, type HistoryItem } from '../services/api';

export default function Dashboard() {
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getHistory(100)
            .then((res) => setHistory(res.data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const totalPredictions = history.length;
    const anomalies = history.filter((h) => h.anomaly_flag).length;
    const rulValues = history.filter((h) => h.rul_prediction !== null).map((h) => h.rul_prediction!);
    const avgRUL = rulValues.length > 0 ? Math.round(rulValues.reduce((a, b) => a + b, 0) / rulValues.length) : 0;

    const healthCounts = { Healthy: 0, Warning: 0, Critical: 0 };
    history.forEach((h) => {
        if (h.health_status && h.health_status in healthCounts) {
            healthCounts[h.health_status as keyof typeof healthCounts]++;
        }
    });

    const recent = history.slice(0, 5);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                    Predictive Maintenance Dashboard
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Real-time monitoring and AI-driven predictions for smart factory equipment</p>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">{error}</div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Predictions"
                    value={totalPredictions}
                    icon={<Activity className="w-5 h-5" />}
                    subtitle="All time"
                    color="text-blue-400"
                />
                <StatCard
                    title="Anomalies Detected"
                    value={anomalies}
                    icon={<AlertTriangle className="w-5 h-5" />}
                    subtitle={`${totalPredictions > 0 ? ((anomalies / totalPredictions) * 100).toFixed(1) : 0}% of total`}
                    color="text-red-400"
                />
                <StatCard
                    title="Average RUL"
                    value={`${avgRUL} cycles`}
                    icon={<Clock className="w-5 h-5" />}
                    subtitle={`From ${rulValues.length} predictions`}
                    color="text-emerald-400"
                />
                <StatCard
                    title="Health Checks"
                    value={healthCounts.Healthy + healthCounts.Warning + healthCounts.Critical}
                    icon={<TrendingUp className="w-5 h-5" />}
                    subtitle={`${healthCounts.Healthy} healthy`}
                    color="text-amber-400"
                />
            </div>

            {/* Health Distribution + Recent */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Health Distribution */}
                <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Health Distribution</h2>
                    <div className="space-y-4">
                        {(['Healthy', 'Warning', 'Critical'] as const).map((status) => {
                            const count = healthCounts[status];
                            const total = healthCounts.Healthy + healthCounts.Warning + healthCounts.Critical;
                            const pct = total > 0 ? (count / total) * 100 : 0;
                            const barColor = status === 'Healthy' ? 'bg-emerald-500' : status === 'Warning' ? 'bg-amber-500' : 'bg-red-500';
                            return (
                                <div key={status}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="text-slate-700 dark:text-slate-300">{status}</span>
                                        <span className="text-slate-500 dark:text-slate-400">{count} ({pct.toFixed(1)}%)</span>
                                    </div>
                                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Recent Predictions */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Recent Predictions</h2>
                    {recent.length === 0 ? (
                        <p className="text-slate-500 text-sm">No predictions yet. Head to the Predict page to get started.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700/50">
                                        <th className="text-left pb-3 font-medium">Time</th>
                                        <th className="text-left pb-3 font-medium">Endpoint</th>
                                        <th className="text-left pb-3 font-medium">RUL</th>
                                        <th className="text-left pb-3 font-medium">Health</th>
                                        <th className="text-left pb-3 font-medium">Anomaly</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/30">
                                    {recent.map((item) => (
                                        <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                                            <td className="py-3 text-slate-700 dark:text-slate-300">{new Date(item.timestamp).toLocaleString()}</td>
                                            <td className="py-3 text-slate-500 dark:text-slate-400 font-mono text-xs">{item.endpoint}</td>
                                            <td className="py-3 text-slate-900 dark:text-white font-medium">{item.rul_prediction !== null ? `${item.rul_prediction} cycles` : '—'}</td>
                                            <td className="py-3">{item.health_status ? <HealthBadge status={item.health_status} size="sm" /> : '—'}</td>
                                            <td className="py-3">
                                                {item.anomaly_flag !== null ? (
                                                    <span className={item.anomaly_flag ? 'text-red-400' : 'text-emerald-400'}>
                                                        {item.anomaly_flag ? 'Yes' : 'No'}
                                                    </span>
                                                ) : '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
