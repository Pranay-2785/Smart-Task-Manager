import { Loader2 } from 'lucide-react';

const Loading = ({ fullScreen = false, message = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600 dark:text-indigo-400" />
      <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
};

export default Loading;
