import { useEffect, useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart,
    PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts';
import StatCard from '../components/StatCard';
import {
    getModelVersions, getModelComparison, setActiveModel,
    type ModelVersionInfo, type ModelCompareItem,
} from '../services/api';
import { Layers, CheckCircle, ArrowRightLeft, Zap } from 'lucide-react';

export default function Models() {
    const [versions, setVersions] = useState<ModelVersionInfo[]>([]);
    const [comparison, setComparison] = useState<ModelCompareItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [switching, setSwitching] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    const fetchData = () => {
        setLoading(true);
        Promise.all([getModelVersions(), getModelComparison()])
            .then(([versionsRes, compareRes]) => {
                setVersions(versionsRes.data.versions);
                setComparison(compareRes.data);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchData(); }, []);

    const handleSetActive = async (version: string) => {
        setSwitching(true);
        setError('');
        setSuccessMsg('');
        try {
            const res = await setActiveModel(version);
            setSuccessMsg(res.data.message);
            fetchData();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to switch version');
        } finally {
            setSwitching(false);
        }
    };

    const active = versions.find((v) => v.is_active);

    // Bar chart data for comparison
    const barData = comparison
        .filter((c) => c.metrics)
        .map((c) => ({
            version: `${c.version} (${c.name})`,
            'Accuracy (%)': c.metrics ? (c.metrics.random_forest_health.accuracy * 100) : 0,
            'F1 Score (%)': c.metrics ? (c.metrics.random_forest_health.f1_weighted * 100) : 0,
            'LSTM MAE': c.metrics ? c.metrics.lstm_rul.mae : 0,
            'LSTM RMSE': c.metrics ? c.metrics.lstm_rul.rmse : 0,
        }));

    // Radar chart data
    const radarData = comparison.filter((c) => c.metrics).length >= 2
        ? [
            { metric: 'Accuracy', ...Object.fromEntries(comparison.filter((c) => c.metrics).map((c) => [c.version, (c.metrics!.random_forest_health.accuracy * 100)])) },
            { metric: 'F1 Score', ...Object.fromEntries(comparison.filter((c) => c.metrics).map((c) => [c.version, (c.metrics!.random_forest_health.f1_weighted * 100)])) },
            { metric: 'Low MAE', ...Object.fromEntries(comparison.filter((c) => c.metrics).map((c) => [c.version, Math.max(0, 100 - c.metrics!.lstm_rul.mae * 5)])) },
            { metric: 'Low RMSE', ...Object.fromEntries(comparison.filter((c) => c.metrics).map((c) => [c.version, Math.max(0, 100 - c.metrics!.lstm_rul.rmse * 5)])) },
        ]
        : [];

    const versionColors = ['#3b82f6', '#f59e0b', '#10b981', '#ef4444'];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Model Management</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Compare model versions, track experiments, and switch the active model</p>
            </div>

            {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">{error}</div>}
            {successMsg && <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-4 text-emerald-400 text-sm">{successMsg}</div>}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Versions"
                    value={versions.length}
                    icon={<Layers className="w-5 h-5" />}
                    subtitle="Registered models"
                    color="text-blue-400"
                />
                <StatCard
                    title="Active Version"
                    value={active?.version ?? '—'}
                    icon={<CheckCircle className="w-5 h-5" />}
                    subtitle={active?.name ?? ''}
                    color="text-emerald-400"
                />
                <StatCard
                    title="Best Accuracy"
                    value={`${(Math.max(...versions.map((v) => v.metrics?.rf_accuracy ?? 0)) * 100).toFixed(1)}%`}
                    icon={<Zap className="w-5 h-5" />}
                    subtitle="Across all versions"
                    color="text-amber-400"
                />
                <StatCard
                    title="Best MAE"
                    value={Math.min(...versions.map((v) => v.metrics?.lstm_mae ?? Infinity)).toFixed(2)}
                    icon={<ArrowRightLeft className="w-5 h-5" />}
                    subtitle="Lowest LSTM MAE"
                    color="text-cyan-400"
                />
            </div>

            {/* Version Cards */}
            <div>
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Model Versions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {versions.map((v) => (
                        <div
                            key={v.version}
                            className={`bg-white dark:bg-slate-800/50 backdrop-blur border rounded-xl p-6 transition-all shadow-sm dark:shadow-none ${v.is_active ? 'border-emerald-500/50 ring-1 ring-emerald-500/20' : 'border-slate-200 dark:border-slate-700/50'}`}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{v.version}</h3>
                                        <span className="text-sm text-slate-500 dark:text-slate-400">— {v.name}</span>
                                        {v.is_active && (
                                            <span className="px-2 py-0.5 text-xs font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                                                Active
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{v.description}</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Created: {v.date}</p>
                                </div>
                                {!v.is_active && (
                                    <button
                                        onClick={() => handleSetActive(v.version)}
                                        disabled={switching}
                                        className="px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white rounded-lg transition-colors"
                                    >
                                        {switching ? 'Switching...' : 'Set Active'}
                                    </button>
                                )}
                            </div>

                            {v.metrics && (
                                <div className="grid grid-cols-2 gap-3 mt-4">
                                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 dark:text-slate-500">LSTM MAE</p>
                                        <p className="text-lg font-bold text-blue-400">{v.metrics.lstm_mae.toFixed(3)}</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 dark:text-slate-500">LSTM RMSE</p>
                                        <p className="text-lg font-bold text-cyan-400">{v.metrics.lstm_rmse.toFixed(3)}</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 dark:text-slate-500">RF Accuracy</p>
                                        <p className="text-lg font-bold text-emerald-400">{(v.metrics.rf_accuracy * 100).toFixed(1)}%</p>
                                    </div>
                                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3">
                                        <p className="text-xs text-slate-500 dark:text-slate-500">RF F1 Score</p>
                                        <p className="text-lg font-bold text-amber-400">{(v.metrics.rf_f1 * 100).toFixed(1)}%</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Comparison Charts */}
            {barData.length >= 2 && (
                <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Classification Metrics Bar Chart */}
                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Classification Metrics Comparison</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                                    <XAxis dataKey="version" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} domain={[0, 100]} />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--tooltip-bg)', border: '1px solid var(--tooltip-border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)' }} />
                                    <Bar dataKey="Accuracy (%)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="F1 Score (%)" fill="#10b981" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* LSTM Error Metrics Bar Chart */}
                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">LSTM Error Comparison</h2>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={barData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                                    <XAxis dataKey="version" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--tooltip-bg)', border: '1px solid var(--tooltip-border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)' }} />
                                    <Bar dataKey="LSTM MAE" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="LSTM RMSE" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Radar Chart */}
                    {radarData.length > 0 && (
                        <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Overall Model Comparison</h2>
                            <ResponsiveContainer width="100%" height={400}>
                                <RadarChart data={radarData}>
                                    <PolarGrid stroke="var(--chart-grid)" />
                                    <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-tertiary)', fontSize: 10 }} />
                                    {comparison.filter((c) => c.metrics).map((c, i) => (
                                        <Radar
                                            key={c.version}
                                            name={`${c.version} (${c.name})`}
                                            dataKey={c.version}
                                            stroke={versionColors[i % versionColors.length]}
                                            fill={versionColors[i % versionColors.length]}
                                            fillOpacity={0.15}
                                            strokeWidth={2}
                                        />
                                    ))}
                                    <Legend wrapperStyle={{ color: 'var(--text-secondary)' }} />
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--tooltip-bg)', border: '1px solid var(--tooltip-border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    )}

                    {/* Detailed Comparison Table */}
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Detailed Metrics Comparison</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700/50">
                                        <th className="text-left pb-3 font-medium">Metric</th>
                                        {comparison.filter((c) => c.metrics).map((c) => (
                                            <th key={c.version} className="text-right pb-3 font-medium">
                                                {c.version} ({c.name}) {c.is_active && '✓'}
                                            </th>
                                        ))}
                                        <th className="text-right pb-3 font-medium">Improvement</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/30">
                                    {[
                                        { label: 'LSTM MAE', key: 'mae', get: (m: ModelCompareItem['metrics']) => m?.lstm_rul.mae, fmt: (v: number) => v.toFixed(3), lower: true },
                                        { label: 'LSTM RMSE', key: 'rmse', get: (m: ModelCompareItem['metrics']) => m?.lstm_rul.rmse, fmt: (v: number) => v.toFixed(3), lower: true },
                                        { label: 'RF Accuracy', key: 'acc', get: (m: ModelCompareItem['metrics']) => m?.random_forest_health.accuracy, fmt: (v: number) => `${(v * 100).toFixed(1)}%`, lower: false },
                                        { label: 'RF F1 Score', key: 'f1', get: (m: ModelCompareItem['metrics']) => m?.random_forest_health.f1_weighted, fmt: (v: number) => `${(v * 100).toFixed(1)}%`, lower: false },
                                        { label: 'Anomaly Ratio', key: 'ar', get: (m: ModelCompareItem['metrics']) => m?.isolation_forest.anomaly_ratio, fmt: (v: number) => `${(v * 100).toFixed(2)}%`, lower: false },
                                    ].map(({ label, get, fmt, lower }) => {
                                        const vals = comparison.filter((c) => c.metrics).map((c) => get(c.metrics));
                                        const improvement = vals.length >= 2 && vals[0] != null && vals[1] != null
                                            ? lower
                                                ? ((vals[0] - vals[1]) / vals[0] * 100)
                                                : ((vals[1] - vals[0]) / vals[0] * 100)
                                            : null;
                                        return (
                                            <tr key={label} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                                                <td className="py-3 text-slate-700 dark:text-slate-300 font-medium">{label}</td>
                                                {comparison.filter((c) => c.metrics).map((c) => {
                                                    const v = get(c.metrics);
                                                    return (
                                                        <td key={c.version} className="py-3 text-right text-slate-900 dark:text-white">
                                                            {v != null ? fmt(v) : '—'}
                                                        </td>
                                                    );
                                                })}
                                                <td className={`py-3 text-right font-medium ${improvement != null && improvement > 0 ? 'text-emerald-400' : improvement != null && improvement < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                                                    {improvement != null ? `${improvement > 0 ? '+' : ''}${improvement.toFixed(1)}%` : '—'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
