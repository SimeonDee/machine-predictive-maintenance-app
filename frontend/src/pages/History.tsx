import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import HealthBadge from '../components/HealthBadge';
import { getHistory, type HistoryItem } from '../services/api';

const PAGE_SIZE = 15;

export default function History() {
    const [data, setData] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [page, setPage] = useState(0);
    const [search, setSearch] = useState('');

    useEffect(() => {
        getHistory(500)
            .then((res) => setData(res.data))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    const filtered = data.filter((item) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
            item.endpoint.toLowerCase().includes(q) ||
            (item.health_status?.toLowerCase().includes(q)) ||
            item.timestamp.toLowerCase().includes(q)
        );
    });

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Prediction History</h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Browse past predictions and results</p>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">{error}</div>
            )}

            {/* Search */}
            <div className="flex items-center gap-4">
                <input
                    type="text"
                    placeholder="Search by endpoint, health status, or date..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                    className="flex-1 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-lg px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors shadow-sm dark:shadow-none"
                />
                <span className="text-sm text-slate-500 dark:text-slate-400">{filtered.length} records</span>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl overflow-hidden shadow-sm dark:shadow-none">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700/50">
                                <th className="text-left px-6 py-4 font-medium">#</th>
                                <th className="text-left px-6 py-4 font-medium">Timestamp</th>
                                <th className="text-left px-6 py-4 font-medium">RUL</th>
                                <th className="text-left px-6 py-4 font-medium">Health Status</th>
                                <th className="text-left px-6 py-4 font-medium">Anomaly</th>
                                <th className="text-left px-6 py-4 font-medium">Score</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/30">
                            {pageData.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        No predictions found
                                    </td>
                                </tr>
                            ) : (
                                pageData.map((item, idx) => (
                                    <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors">
                                        <td className="px-6 py-4 text-slate-500">{page * PAGE_SIZE + idx + 1}</td>
                                        <td className="px-6 py-4 text-slate-700 dark:text-slate-300">{new Date(item.timestamp).toLocaleString()}</td>
                                        <td className="px-6 py-4 text-slate-900 dark:text-white font-medium">
                                            {item.rul_prediction !== null ? `${item.rul_prediction} cycles` : '—'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {item.health_status ? <HealthBadge status={item.health_status} size="sm" /> : '—'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {item.anomaly_flag !== null ? (
                                                <span className={`inline-flex items-center gap-1 ${item.anomaly_flag ? 'text-red-400' : 'text-emerald-400'}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${item.anomaly_flag ? 'bg-red-400' : 'bg-emerald-400'}`} />
                                                    {item.anomaly_flag ? 'Yes' : 'No'}
                                                </span>
                                            ) : '—'}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono text-xs">
                                            {item.anomaly_score !== null ? item.anomaly_score.toFixed(4) : '—'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-700/50">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                            Page {page + 1} of {totalPages}
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage((p) => Math.max(0, p - 1))}
                                disabled={page === 0}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                            >
                                <ChevronLeft className="w-4 h-4" /> Previous
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                                disabled={page >= totalPages - 1}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm disabled:opacity-40 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                            >
                                Next <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
