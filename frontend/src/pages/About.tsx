import { Cpu, Database, Brain, BarChart3, Cog, ExternalLink } from 'lucide-react';

export default function About() {
    return (
        <div className="space-y-8 max-w-4xl">
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                    About This Project
                </h1>
                <p className="text-slate-600 dark:text-slate-400 mt-1">Predictive Maintenance in Smart Factories — BSc Final Year Project</p>
            </div>

            {/* Overview */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">Project Overview</h2>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    This project implements an AI-driven predictive maintenance system for turbofan jet engines.
                    By analyzing sensor data from engine operation cycles, the system predicts the Remaining Useful Life (RUL),
                    classifies equipment health status, and detects anomalous behavior — enabling proactive maintenance
                    scheduling and reducing unplanned downtime in industrial environments.
                </p>
            </div>

            {/* Methodology */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">Methodology</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-5 border border-slate-200 dark:border-slate-700/30">
                        <div className="p-2 bg-blue-500/20 rounded-lg w-fit mb-3">
                            <Brain className="w-6 h-6 text-blue-400" />
                        </div>
                        <h3 className="text-slate-900 dark:text-white font-semibold mb-2">LSTM Neural Network</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Long Short-Term Memory network for RUL prediction. Processes 30-step temporal sequences
                            of 58 engineered features to predict remaining operational cycles.
                        </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-5 border border-slate-200 dark:border-slate-700/30">
                        <div className="p-2 bg-emerald-500/20 rounded-lg w-fit mb-3">
                            <BarChart3 className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h3 className="text-slate-900 dark:text-white font-semibold mb-2">Random Forest</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Ensemble classifier for health status categorization. Labels equipment as Healthy,
                            Warning, or Critical based on the latest sensor feature snapshot.
                        </p>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-5 border border-slate-200 dark:border-slate-700/30">
                        <div className="p-2 bg-amber-500/20 rounded-lg w-fit mb-3">
                            <Cog className="w-6 h-6 text-amber-400" />
                        </div>
                        <h3 className="text-slate-900 dark:text-white font-semibold mb-2">Isolation Forest</h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                            Unsupervised anomaly detection algorithm. Identifies unusual sensor patterns that may
                            indicate equipment malfunction or degradation outside normal operational bounds.
                        </p>
                    </div>
                </div>
            </div>

            {/* Dataset */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-cyan-500/20 rounded-lg">
                        <Database className="w-6 h-6 text-cyan-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Dataset</h2>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            <strong className="text-slate-900 dark:text-white">NASA C-MAPSS</strong> (Commercial Modular Aero-Propulsion System Simulation) —
                            Turbofan engine degradation simulation dataset. Contains multi-variate time series from multiple
                            engine units with 21 sensor measurements and 3 operational settings, simulated from healthy to failure state.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {['FD001', 'FD002', 'FD003', 'FD004'].map((ds) => (
                                <span key={ds} className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-700/50 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-600/30">
                                    {ds}
                                </span>
                            ))}
                        </div>
                        <a
                            href="https://www.kaggle.com/datasets/behrad3d/nasa-cmaps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-sm font-medium rounded-lg border border-blue-500/30 transition-colors"
                        >
                            <ExternalLink className="w-4 h-4" />
                            View Dataset on Kaggle
                        </a>
                    </div>
                </div>
            </div>

            {/* Tech Stack */}
            <div className="bg-white dark:bg-slate-800/50 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-xl p-6 shadow-sm dark:shadow-none">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-purple-500/20 rounded-lg">
                        <Cpu className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">Technology Stack</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {[
                                { name: 'Python', desc: 'Backend & ML' },
                                { name: 'TensorFlow / Keras', desc: 'LSTM Model' },
                                { name: 'scikit-learn', desc: 'RF & IF Models' },
                                { name: 'FastAPI', desc: 'REST API' },
                                { name: 'React + TypeScript', desc: 'Frontend' },
                                { name: 'Tailwind CSS', desc: 'Styling' },
                            ].map(({ name, desc }) => (
                                <div key={name} className="bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 border border-slate-200 dark:border-slate-700/30">
                                    <p className="text-slate-900 dark:text-white text-sm font-medium">{name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-500">{desc}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
