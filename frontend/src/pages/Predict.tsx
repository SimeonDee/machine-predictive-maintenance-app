import { useState } from 'react';
import { Send, RotateCcw } from 'lucide-react';
import GaugeChart from '../components/GaugeChart';
import HealthBadge from '../components/HealthBadge';
import { predictRUL, predictHealth, detectAnomaly, type RULResponse, type HealthResponse, type AnomalyResponse } from '../services/api';

const SENSOR_FIELDS = [
    'op_setting_1', 'op_setting_2',
    'sensor_2', 'sensor_3', 'sensor_4', 'sensor_7',
    'sensor_8', 'sensor_9', 'sensor_11', 'sensor_12',
    'sensor_13', 'sensor_14', 'sensor_15', 'sensor_17',
    'sensor_20', 'sensor_21',
];

const DEFAULT_VALUES: Record<string, number> = {
    op_setting_1: 0.0023,
    op_setting_2: 0.0003,
    sensor_2: 641.82,
    sensor_3: 1589.70,
    sensor_4: 1400.60,
    sensor_7: 554.36,
    sensor_8: 2388.06,
    sensor_9: 9046.19,
    sensor_11: 47.47,
    sensor_12: 521.66,
    sensor_13: 2388.02,
    sensor_14: 8138.62,
    sensor_15: 8.4195,
    sensor_17: 392.0,
    sensor_20: 39.06,
    sensor_21: 23.4190,
};

export default function Predict() {
    const [values, setValues] = useState<Record<string, string>>(
        Object.fromEntries(SENSOR_FIELDS.map((f) => [f, DEFAULT_VALUES[f]?.toString() ?? '0']))
    );
    const [timesteps, setTimesteps] = useState(30);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState<{
        rul: RULResponse | null;
        health: HealthResponse | null;
        anomaly: AnomalyResponse | null;
    } | null>(null);

    const handleChange = (field: string, val: string) => {
        setValues((prev) => ({ ...prev, [field]: val }));
    };

    const handleReset = () => {
        setValues(Object.fromEntries(SENSOR_FIELDS.map((f) => [f, DEFAULT_VALUES[f]?.toString() ?? '0'])));
        setResults(null);
        setError('');
    };

    const handlePredict = async () => {
        setLoading(true);
        setError('');
        setResults(null);

        try {
            const row = SENSOR_FIELDS.map((f) => parseFloat(values[f]) || 0);
            const sensor_readings = Array.from({ length: timesteps }, () => [...row]);
            const payload = { sensor_readings };

            const [rulRes, healthRes, anomalyRes] = await Promise.all([
                predictRUL(payload),
                predictHealth(payload),
                detectAnomaly(payload),
            ]);

            setResults({
                rul: rulRes.data,
                health: healthRes.data,
                anomaly: anomalyRes.data,
            });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Prediction failed';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Run Prediction</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Enter sensor readings to predict RUL, health status, and detect anomalies</p>
            </div>

            {/* Input Form */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Sensor Readings</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                            Enter one set of readings — they will be replicated across {timesteps} timesteps for demo purposes
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-slate-600 dark:text-slate-400">Timesteps:</label>
                        <select
                            value={timesteps}
                            onChange={(e) => setTimesteps(Number(e.target.value))}
                            className="bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                        >
                            {[5, 10, 15, 20, 25, 30].map((n) => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {SENSOR_FIELDS.map((field) => (
                        <div key={field}>
                            <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1 font-medium">{field.replace('_', ' ')}</label>
                            <input
                                type="number"
                                step="any"
                                value={values[field]}
                                onChange={(e) => handleChange(field, e.target.value)}
                                className="w-full bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600/50 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
                            />
                        </div>
                    ))}
                </div>

                {error && (
                    <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{error}</div>
                )}

                <div className="flex gap-3 mt-6">
                    <button
                        onClick={handlePredict}
                        disabled={loading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
                    >
                        {loading ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                        {loading ? 'Predicting...' : 'Predict'}
                    </button>
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 px-6 py-2.5 rounded-lg font-medium transition-colors"
                    >
                        <RotateCcw className="w-4 h-4" />
                        Reset
                    </button>
                </div>
            </div>

            {/* Results */}
            {results && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* RUL */}
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 flex flex-col items-center shadow-sm dark:shadow-none">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Remaining Useful Life</h3>
                        <GaugeChart value={results.rul?.rul ?? 0} max={200} label="Predicted RUL" unit="cycles" />
                    </div>

                    {/* Health */}
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 flex flex-col items-center justify-center shadow-sm dark:shadow-none">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Health Status</h3>
                        <HealthBadge status={results.health?.status ?? 'Unknown'} size="lg" />
                        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-4">
                            {((results.health?.confidence ?? 0) * 100).toFixed(1)}%
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Confidence</p>
                    </div>

                    {/* Anomaly */}
                    <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 flex flex-col items-center justify-center shadow-sm dark:shadow-none">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Anomaly Detection</h3>
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${results.anomaly?.is_anomaly
                            ? 'bg-red-500/20 text-red-400 border-2 border-red-500/50'
                            : 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/50'
                            }`}>
                            {results.anomaly?.is_anomaly ? '⚠' : '✓'}
                        </div>
                        <p className={`text-lg font-semibold mt-3 ${results.anomaly?.is_anomaly ? 'text-red-400' : 'text-emerald-400'}`}>
                            {results.anomaly?.is_anomaly ? 'Anomaly Detected' : 'Normal'}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                            Score: {results.anomaly?.score.toFixed(4)}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
