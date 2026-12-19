const colorVariants = {
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    accent: 'hover:border-indigo-200 dark:hover:border-indigo-500/30',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    accent: 'hover:border-emerald-200 dark:hover:border-emerald-500/30',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    accent: 'hover:border-amber-200 dark:hover:border-amber-500/30',
  },
  blue: {
    iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    accent: 'hover:border-blue-200 dark:hover:border-blue-500/30',
  },
  rose: {
    iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    accent: 'hover:border-rose-200 dark:hover:border-rose-500/30',
  },
};

const StatCard = ({ title, value, subtitle, icon: Icon, color = 'indigo', onClick }) => {
  const variant = colorVariants[color] || colorVariants.indigo;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === 'Enter' && onClick() : undefined}
      className={`card p-5 transition-all duration-150 ${variant.accent} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-soft' : 'hover:shadow-soft'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${variant.iconBg}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
