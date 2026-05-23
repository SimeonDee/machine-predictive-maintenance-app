import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Cpu, GraduationCap, BookOpen, User, Hash, Building2, Calendar, UserCheck } from 'lucide-react';

export default function Splash() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white flex items-center justify-center p-6">
            <div className="w-full max-w-5xl border-2 border-slate-300 dark:border-slate-700 rounded-3xl flex flex-col overflow-hidden bg-white/80 dark:bg-slate-950/80 backdrop-blur shadow-xl">
                {/* Hero Section */}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
                    {/* Background glow effects */}
                    <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />
                    <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[100px] pointer-events-none" />

                    {/* Institution Badge */}
                    <div className="mb-8 flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/50 rounded-full text-xs text-slate-600 dark:text-slate-400 backdrop-blur">
                        <GraduationCap className="w-4 h-4 text-blue-400" />
                        <span>Final Year Project — HND in Artificial Intelligence</span>
                    </div>

                    {/* Logo */}
                    <div className="p-4 bg-blue-500/20 rounded-2xl border border-blue-500/30 mb-6">
                        <Activity className="w-12 h-12 text-blue-400" />
                    </div>

                    {/* Title */}
                    <h1 className="text-4xl md:text-5xl font-bold text-center leading-tight max-w-3xl">
                        <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
                            Predictive Maintenance System
                        </span>
                    </h1>
                    <h2 className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 text-center mt-3 max-w-2xl font-light">
                        for Smart Factory Equipment Using Machine Learning
                    </h2>

                    <p className="text-sm text-slate-500 dark:text-slate-500 text-center mt-4 max-w-xl leading-relaxed">
                        An AI-driven system that predicts Remaining Useful Life (RUL), classifies equipment health,
                        and detects anomalies in turbofan jet engines using the NASA C-MAPSS dataset.
                    </p>

                    {/* Enter Button */}
                    <Link
                        to="/dashboard"
                        className="mt-10 group inline-flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-105"
                    >
                        <Cpu className="w-5 h-5" />
                        Launch Dashboard
                        <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>

                {/* Student Details Section */}
                <div className="px-6 pb-12">
                    <div className="max-w-3xl mx-auto bg-white dark:bg-slate-800/40 backdrop-blur border border-slate-200 dark:border-slate-700/50 rounded-2xl p-8 shadow-sm dark:shadow-none">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 text-center flex items-center justify-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-400" />
                            Project Details
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                            {/* Student Name */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg mt-0.5">
                                    <User className="w-4 h-4 text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">Student Name</p>
                                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">AJIBADE IBRAHIM BOLAJI</p>
                                </div>
                            </div>

                            {/* Matric Number */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg mt-0.5">
                                    <Hash className="w-4 h-4 text-cyan-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">Matric Number</p>
                                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">AI/HND/F24/0065</p>
                                </div>
                            </div>

                            {/* Session */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg mt-0.5">
                                    <Calendar className="w-4 h-4 text-amber-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">Academic Session</p>
                                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">2025/2026</p>
                                </div>
                            </div>

                            {/* Supervisor */}
                            <div className="flex items-start gap-3">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg mt-0.5">
                                    <UserCheck className="w-4 h-4 text-purple-400" />
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">Supervisor</p>
                                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">DR. A. O. ABDULLAHI</p>
                                </div>
                            </div>

                            {/* Department */}
                            <div className="md:col-span-2 flex flex-col items-center gap-2 mt-4">
                                <div className="p-2 bg-slate-100 dark:bg-slate-700/50 rounded-lg">
                                    <Building2 className="w-4 h-4 text-emerald-400" />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs text-slate-500 dark:text-slate-500 uppercase tracking-wider font-medium">Department</p>
                                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">Department of Artificial Intelligence</p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">School of Computing, The Federal Polytechnic Offa</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-500">Offa, Kwara State, Nigeria</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-200 dark:border-slate-800/50 py-4 text-center">
                    <p className="text-xs text-slate-400 dark:text-slate-600">
                        &copy; 2026 — HND AI Final Year Project &middot; The Federal Polytechnic Offa
                    </p>
                </div>
            </div>
        </div>
    );
}
