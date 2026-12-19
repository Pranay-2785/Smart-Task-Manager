import {
  X,
  Calendar,
  Tag,
  Clock,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { formatDate, formatRelativeDue, isTaskOverdue } from '../utils/dateUtils';
import {
  getPriorityBadgeClasses,
  getStatusBadgeClasses,
  getCategoryBadgeClasses,
} from '../utils/taskStyles';
import Badge from './Badge';

const TaskDetailModal = ({ task, isOpen, onClose, onEdit, onDelete, onToggleComplete }) => {
  if (!isOpen || !task) return null;

  const overdue = isTaskOverdue(task);
  const completed = task.status === 'Completed';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
    >
      <div className="card w-full max-w-lg overflow-hidden shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
                task.status
              )}`}
            >
              {task.status}
            </Badge>
            <Badge
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getPriorityBadgeClasses(
                task.priority
              )}`}
            >
              {task.priority} Priority
            </Badge>
            {overdue && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300">
                <AlertCircle className="h-3 w-3" />
                Overdue
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <div>
            <h2
              id="task-detail-title"
              className={`text-xl font-bold text-slate-900 dark:text-white ${
                completed ? 'line-through opacity-75' : ''
              }`}
            >
              {task.title}
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {task.description || 'No description provided for this task.'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 dark:bg-slate-800/60">
            <div className="flex items-center gap-2.5">
              <Calendar className={`h-4 w-4 ${overdue ? 'text-rose-500' : 'text-slate-400'}`} />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Due Date
                </p>
                <p
                  className={`text-sm font-semibold ${
                    overdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {formatDate(task.dueDate)}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatRelativeDue(task)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Tag className="h-4 w-4 text-slate-400" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  Category
                </p>
                <Badge
                  className={`mt-0.5 inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${getCategoryBadgeClasses(
                    task.category
                  )}`}
                >
                  {task.category}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:col-span-2">
              <Clock className="h-4 w-4 text-slate-400" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Created {formatDate(task.createdAt)} · Updated {formatDate(task.updatedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className="btn-secondary !py-2"
          >
            <CheckCircle2 className={`h-4 w-4 ${completed ? 'text-emerald-600' : 'text-slate-400'}`} />
            <span>{completed ? 'Mark Pending' : 'Mark Completed'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="btn-primary !py-2"
            >
              <Pencil className="h-4 w-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onDelete(task);
              }}
              className="btn-danger !py-2"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;
