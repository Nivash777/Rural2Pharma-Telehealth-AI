import { Link } from 'react-router-dom';

export default function Logo({ light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-sm group-hover:bg-emerald-500 transition-colors">
        <svg
          className="w-6 h-6 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 4v16M4 12h16" />
          <circle cx="12" cy="12" r="9" className="opacity-30" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`text-lg font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-navy-900'
          }`}
        >
          Rural<span className="text-emerald-600">2</span>Pharma
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-widest ${
            light ? 'text-emerald-300' : 'text-slate-500'
          }`}
        >
          TeleHealth AI
        </span>
      </div>
    </Link>
  );
}
