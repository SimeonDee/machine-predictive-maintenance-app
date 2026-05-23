import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Brain, History, BarChart3, Info, Activity, Layers, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/predict', icon: Brain, label: 'Predict' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/performance', icon: BarChart3, label: 'Performance' },
    { to: '/models', icon: Layers, label: 'Models' },
    { to: '/about', icon: Info, label: 'About' },
];

export default function Sidebar() {
    const { theme, toggleTheme } = useTheme();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-white dark:bg-slate-900/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700/50 flex flex-col z-50">
            {/* Logo */}
            <div className="p-6 border-b border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Activity className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">PredictMaint</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-500">Smart Factory AI</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                {navItems.map(({ to, icon: Icon, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === '/dashboard'}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
                            }`
                        }
                    >
                        <Icon className="w-5 h-5" />
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* Theme Toggle */}
            <div className="px-4 pb-2">
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all duration-200"
                >
                    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-700/50">
                <p className="text-xs text-slate-400 dark:text-slate-600 text-center">BSc Final Project &copy; 2025</p>
            </div>
        </aside>
    );
}
