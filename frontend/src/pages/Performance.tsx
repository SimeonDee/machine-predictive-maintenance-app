import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';
import { getMetrics, getTrainingHistory, getPlotUrl, getModelVersions, type Metrics, type TrainingHistory, type ModelVersionInfo } from '../services/api';
import { Target, TrendingDown, CheckCircle, BarChart3 } from 'lucide-react';

export default function Performance() {
    const [metrics, setMetrics] = useState<Metrics | null>(null);
    const [trainingHistory, setTrainingHistory] = useState<TrainingHistory | null>(null);
    const [versions, setVersions] = useState<ModelVersionInfo[]>([]);
    const [selectedVersion, setSelectedVersion] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getModelVersions()
            .then((res) => {
                setVersions(res.data.versions);
                const active = res.data.versions.find((v) => v.is_active);
                if (active) setSelectedVersion(active.version);
            })
            .catch((err) => {
                setError(err.message);
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        if (!selectedVersion) return;
        setLoading(true);
        Promise.all([getMetrics(selectedVersion), getTrainingHistory(selectedVersion)])
            .then(([metricsRes, historyRes]) => {
                setMetrics(metricsRes.data);
                setTrainingHistory(historyRes.data);
            })
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, [selectedVersion]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400" />
            </div>
        );
    }

    const chartData = trainingHistory
        ? trainingHistory.loss.map((loss, i) => ({
            epoch: i + 1,
            'Training Loss': Math.round(loss * 100) / 100,
            'Validation Loss': trainingHistory.val_loss[i] ? Math.round(trainingHistory.val_loss[i] * 100) / 100 : null,
        }))
        : [];

    const report = metrics?.random_forest_health?.classification_report;
    const classes = report ? Object.keys(report).filter((k) => !k.includes('avg') && k !== 'accuracy') : [];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Model Performance</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">Evaluation metrics and training curves for all models</p>
                </div>
                {versions.length > 1 && (
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-slate-600 dark:text-slate-400">Version:</label>
                        <select
                            value={selectedVersion}
                            onChange={(e) => setSelectedVersion(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                        >
                            {versions.map((v) => (
                                <option key={v.version} value={v.version}>
                                    {v.version} — {v.name} {v.is_active ? '(active)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">{error}</div>
            )}

            {/* Metric Cards */}
            {metrics && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard
                        title="LSTM MAE"
                        value={metrics.lstm_rul.mae.toFixed(2)}
                        icon={<Target className="w-5 h-5" />}
                        subtitle="Mean Absolute Error (cycles)"
                        color="text-blue-400"
                    />
                    <StatCard
                        title="LSTM RMSE"
                        value={metrics.lstm_rul.rmse.toFixed(2)}
                        icon={<TrendingDown className="w-5 h-5" />}
                        subtitle="Root Mean Squared Error"
                        color="text-cyan-400"
                    />
                    <StatCard
                        title="RF Accuracy"
                        value={`${(metrics.random_forest_health.accuracy * 100).toFixed(1)}%`}
                        icon={<CheckCircle className="w-5 h-5" />}
                        subtitle="Health classification"
                        color="text-emerald-400"
                    />
                    <StatCard
                        title="RF F1 Score"
                        value={(metrics.random_forest_health.f1_weighted).toFixed(4)}
                        icon={<BarChart3 className="w-5 h-5" />}
                        subtitle="Weighted average"
                        color="text-amber-400"
                    />
                </div>
            )}

            {/* Training Loss Chart */}
            {chartData.length > 0 && (
                <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">LSTM Training Loss Curve</h2>
                    <ResponsiveContainer width="100%" height={350}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                            <XAxis dataKey="epoch" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} label={{ value: 'Epoch', position: 'insideBottom', offset: -5, fill: 'var(--text-secondary)' }} />
                            <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} label={{ value: 'Loss', angle: -90, position: 'insideLeft', fill: 'var(--text-secondary)' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: 'var(--tooltip-bg)', border: '1px solid var(--tooltip-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
                                labelStyle={{ color: 'var(--text-secondary)' }}
                            />
                            <Legend wrapperStyle={{ color: 'var(--text-secondary)' }} />
                            <Line type="monotone" dataKey="Training Loss" stroke="#3b82f6" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="Validation Loss" stroke="#f59e0b" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Classification Report & Confusion Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Classification Report */}
                {report && (
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Classification Report</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700/50">
                                        <th className="text-left pb-3 font-medium">Class</th>
                                        <th className="text-right pb-3 font-medium">Precision</th>
                                        <th className="text-right pb-3 font-medium">Recall</th>
                                        <th className="text-right pb-3 font-medium">F1</th>
                                        <th className="text-right pb-3 font-medium">Support</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/30">
                                    {classes.map((cls) => (
                                        <tr key={cls} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                                            <td className="py-3 text-slate-700 dark:text-slate-300 font-medium">{cls}</td>
                                            <td className="py-3 text-right text-slate-900 dark:text-white">{(report[cls].precision * 100).toFixed(1)}%</td>
                                            <td className="py-3 text-right text-slate-900 dark:text-white">{(report[cls].recall * 100).toFixed(1)}%</td>
                                            <td className="py-3 text-right text-slate-900 dark:text-white">{report[cls]['f1-score'].toFixed(4)}</td>
                                            <td className="py-3 text-right text-slate-500 dark:text-slate-400">{report[cls].support}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Isolation Forest */}
                {metrics && (
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Isolation Forest Stats</h2>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-400">Anomaly Ratio</span>
                                <span className="text-slate-900 dark:text-white font-medium">{(metrics.isolation_forest.anomaly_ratio * 100).toFixed(2)}%</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-400">Anomalies Found</span>
                                <span className="text-red-400 font-medium">{metrics.isolation_forest.n_anomalies}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600 dark:text-slate-400">Normal Samples</span>
                                <span className="text-emerald-400 font-medium">{metrics.isolation_forest.n_normal}</span>
                            </div>
                            <div className="mt-4">
                                <div className="text-sm text-slate-600 dark:text-slate-400 mb-2">Normal vs Anomalous</div>
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                                    <div
                                        className="h-full bg-emerald-500 transition-all duration-700"
                                        style={{ width: `${((metrics.isolation_forest.n_normal / (metrics.isolation_forest.n_normal + metrics.isolation_forest.n_anomalies)) * 100)}%` }}
                                    />
                                    <div className="h-full bg-red-500 flex-1" />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Model Plots */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Model Plots</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {['rf_confusion_matrix.png', 'feature_importance.png', 'lstm_training_loss.png', 'isolation_forest_results.png'].map((name) => (
                        <div key={name} className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-4 border border-slate-200 dark:border-slate-700/30">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 font-medium">{name.replace(/_/g, ' ').replace('.png', '')}</p>
                            <img
                                src={getPlotUrl(name, selectedVersion)}
                                alt={name}
                                className="w-full rounded-lg"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
