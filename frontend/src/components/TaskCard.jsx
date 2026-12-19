import {
  Calendar,
  Pencil,
  Trash2,
  Eye,
  CheckCircle2,
  Circle,
  AlertCircle,
} from 'lucide-react';
import { formatDate, formatRelativeDue, isTaskOverdue } from '../utils/dateUtils';
import {
  getPriorityBadgeClasses,
  getStatusBadgeClasses,
  getCategoryBadgeClasses,
} from '../utils/taskStyles';
import Badge from './Badge';

const TaskCard = ({
  task,
  viewMode = 'grid',
  onView,
  onEdit,
  onDelete,
  onToggleComplete,
}) => {
  const overdue = isTaskOverdue(task);
  const completed = task.status === 'Completed';

  if (viewMode === 'list') {
    return (
      <div
        className={`card flex flex-col gap-3 p-4 transition-all hover:shadow-soft sm:flex-row sm:items-center sm:justify-between ${
          overdue ? 'border-l-4 border-l-rose-500' : ''
        }`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className="mt-0.5 shrink-0 text-slate-400 transition-colors hover:text-emerald-600"
            title={completed ? 'Mark as Pending' : 'Mark as Completed'}
            aria-label={completed ? 'Mark task as pending' : 'Mark task as completed'}
          >
            {completed ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onView(task)}
              className={`block truncate text-left text-sm font-semibold text-slate-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 ${
                completed ? 'line-through opacity-60' : ''
              }`}
            >
              {task.title}
            </button>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <Badge
                className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClasses(
                  task.category
                )}`}
              >
                {task.category}
              </Badge>
              <Badge
                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClasses(
                  task.priority
                )}`}
              >
                {task.priority}
              </Badge>
              <Badge
                className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                  task.status
                )}`}
              >
                {task.status}
              </Badge>
              <span
                className={`inline-flex items-center gap-1 text-xs ${
                  overdue
                    ? 'font-semibold text-rose-600 dark:text-rose-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {overdue ? <AlertCircle className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
                {formatDate(task.dueDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1 pl-8 sm:pl-0">
          <button
            type="button"
            onClick={() => onView(task)}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
            title="View details"
            aria-label="View task details"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
            title="Edit task"
            aria-label="Edit task"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
            title="Delete task"
            aria-label="Delete task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`card group flex h-full flex-col p-5 transition-all duration-150 hover:-translate-y-0.5 hover:shadow-soft ${
        overdue ? 'border-t-4 border-t-rose-500' : ''
      }`}
    >
      {/* Top badges */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClasses(
              task.priority
            )}`}
          >
            {task.priority}
          </Badge>
          <Badge
            className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeClasses(
              task.category
            )}`}
          >
            {task.category}
          </Badge>
        </div>

        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          className="shrink-0 text-slate-400 transition-colors hover:text-emerald-600"
          title={completed ? 'Mark as Pending' : 'Mark as Completed'}
          aria-label={completed ? 'Mark task as pending' : 'Mark task as completed'}
        >
          {completed ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
          ) : (
            <Circle className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Title & description */}
      <div className="mt-3 flex-1">
        <button
          type="button"
          onClick={() => onView(task)}
          className={`line-clamp-2 text-left text-base font-semibold text-slate-900 transition-colors hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400 ${
            completed ? 'line-through opacity-65' : ''
          }`}
        >
          {task.title}
        </button>
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
          {task.description || 'No description added.'}
        </p>
      </div>

      {/* Status + Due Date */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <Badge
          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
            task.status
          )}`}
        >
          {task.status}
        </Badge>

        <span
          className={`inline-flex items-center gap-1 text-xs ${
            overdue
              ? 'font-semibold text-rose-600 dark:text-rose-400'
              : 'text-slate-500 dark:text-slate-400'
          }`}
          title={`Due ${formatDate(task.dueDate)}`}
        >
          {overdue ? <AlertCircle className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
          <span>{formatRelativeDue(task)}</span>
        </span>
      </div>

      {/* Actions */}
      <div className="mt-3 flex items-center justify-end gap-1 border-t border-slate-100 pt-2.5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => onView(task)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View</span>
        </button>
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
