import { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES } from '../utils/constants';
import { toDateInputValue } from '../utils/dateUtils';

const getDefaultDueDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
};

const initialFormState = {
  title: '',
  description: '',
  priority: 'Medium',
  status: 'Pending',
  category: 'Personal',
  dueDate: getDefaultDueDate(),
};

const TaskForm = ({ isOpen, initialTask = null, submitting = false, onSubmit, onClose }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  const isEditMode = Boolean(initialTask?._id);

  useEffect(() => {
    if (isOpen) {
      if (initialTask) {
        setFormData({
          title: initialTask.title || '',
          description: initialTask.description || '',
          priority: initialTask.priority || 'Medium',
          status: initialTask.status || 'Pending',
          category: initialTask.category || 'Personal',
          dueDate: toDateInputValue(initialTask.dueDate) || getDefaultDueDate(),
        });
      } else {
        setFormData({
          ...initialFormState,
          dueDate: getDefaultDueDate(),
        });
      }
      setErrors({});
    }
  }, [isOpen, initialTask]);

  if (!isOpen) return null;

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim()) {
      nextErrors.title = 'Task title is required';
    } else if (formData.title.trim().length < 2) {
      nextErrors.title = 'Title must be at least 2 characters';
    } else if (formData.title.trim().length > 120) {
      nextErrors.title = 'Title cannot exceed 120 characters';
    }

    if (formData.description.length > 1000) {
      nextErrors.description = 'Description cannot exceed 1000 characters';
    }

    if (!formData.dueDate) {
      nextErrors.dueDate = 'Due date is required';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({
      ...formData,
      title: formData.title.trim(),
      description: formData.description.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
    >
      <div className="card max-h-[92vh] w-full max-w-lg overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 id="task-form-title" className="text-lg font-bold text-slate-900 dark:text-white">
              {isEditMode ? 'Edit Task' : 'Create New Task'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isEditMode
                ? 'Update task details, status, priority, or deadline.'
                : 'Add a task to organize your schedule and track progress.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          {/* Title */}
          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Complete REST API documentation"
              className={`input-field ${errors.title ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20' : ''}`}
              autoFocus
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="description" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Description
              </label>
              <span className="text-xs text-slate-400">{formData.description.length}/1000</span>
            </div>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Add notes, checklist items, or context..."
              className={`input-field resize-none ${errors.description ? 'border-rose-500' : ''}`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.description}</p>
            )}
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="input-field"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="status" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="input-field"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category & Due Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="input-field"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="dueDate" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Due Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="dueDate"
                name="dueDate"
                type="date"
                value={formData.dueDate}
                onChange={handleChange}
                className={`input-field ${errors.dueDate ? 'border-rose-500' : ''}`}
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.dueDate}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200/80 pt-4 dark:border-slate-800">
            <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isEditMode ? 'Save Changes' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
