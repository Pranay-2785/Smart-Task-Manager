import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../components/AppLayout';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import taskService from '../services/taskService';
import { getErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import {
  CATEGORIES,
  DUE_DATE_FILTERS,
  PRIORITIES,
  SORT_OPTIONS,
  STATUSES,
} from '../utils/constants';

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states initialized from URL params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [dueDate, setDueDate] = useState(searchParams.get('dueDate') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10) || 1);
  const [viewMode, setViewMode] = useState('grid');

  const debouncedSearch = useDebounce(search, 300);

  // Data states
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Sync URL query params into state when user navigates via sidebar links
  useEffect(() => {
    setStatus(searchParams.get('status') || '');
    setPriority(searchParams.get('priority') || '');
    setCategory(searchParams.get('category') || '');
    setDueDate(searchParams.get('dueDate') || '');
    setSort(searchParams.get('sort') || 'newest');
    setSearch(searchParams.get('search') || '');
    setPage(parseInt(searchParams.get('page') || '1', 10) || 1);
  }, [searchParams]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await taskService.getTasks({
        search: debouncedSearch,
        status,
        priority,
        category,
        dueDate,
        sort,
        page,
        limit: 9,
      });
      setTasks(data.tasks || []);
      setPagination(
        data.pagination || {
          page: 1,
          limit: 9,
          total: 0,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to fetch tasks'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, category, dueDate, sort, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const updateFilterParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') {
      next.delete('page');
    }
    setSearchParams(next, { replace: true });
  };

  const handleClearFilters = () => {
    setSearch('');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters = Boolean(search || status || priority || category || dueDate || sort !== 'newest');

  const handleOpenCreate = () => {
    setEditingTask(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setFormOpen(true);
  };

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask?._id) {
        await taskService.updateTask(editingTask._id, payload);
        toast.success('Task updated successfully');
      } else {
        await taskService.createTask(payload);
        toast.success('Task created successfully');
      }
      setFormOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save task'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleComplete = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    try {
      await taskService.updateTaskStatus(task._id, nextStatus);
      toast.success(`Task marked as ${nextStatus}`);
      setViewingTask(null);
      await fetchTasks();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update task status'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskService.deleteTask(deleteTarget._id);
      toast.success('Task deleted successfully');
      setDeleteTarget(null);
      // If we just deleted the last item on a page > 1, step back one page
      if (tasks.length === 1 && page > 1) {
        updateFilterParam('page', String(page - 1));
      } else {
        await fetchTasks();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task'));
    } finally {
      setDeleting(false);
    }
  };

  const isPresetDate = ['', 'overdue', 'today', 'upcoming'].includes(dueDate);

  return (
    <AppLayout
      title="My Tasks"
      subtitle={`${pagination.total} task${pagination.total === 1 ? '' : 's'} matching your current view`}
      onQuickAdd={handleOpenCreate}
    >
      <div className="space-y-5">
        {/* Search & Filter Toolbar */}
        <section className="card space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Search input */}
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  const next = new URLSearchParams(searchParams);
                  if (val) next.set('search', val);
                  else next.delete('search');
                  next.delete('page');
                  setSearchParams(next, { replace: true });
                }}
                placeholder="Search tasks by title..."
                className="input-field pl-10 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => updateFilterParam('search', '')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Right controls: Sort + View Toggle */}
            <div className="flex items-center gap-2">
              <select
                value={sort}
                onChange={(e) => updateFilterParam('sort', e.target.value)}
                aria-label="Sort tasks"
                className="input-field !w-auto min-w-[175px]"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`rounded-lg p-1.5 transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                  title="Grid view"
                  aria-label="Grid view"
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`rounded-lg p-1.5 transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                  title="List view"
                  aria-label="List view"
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Filter Selects */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={status}
              onChange={(e) => updateFilterParam('status', e.target.value)}
              aria-label="Filter by status"
              className="input-field"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={(e) => updateFilterParam('priority', e.target.value)}
              aria-label="Filter by priority"
              className="input-field"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => updateFilterParam('category', e.target.value)}
              aria-label="Filter by category"
              className="input-field"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={isPresetDate ? dueDate : ''}
              onChange={(e) => updateFilterParam('dueDate', e.target.value)}
              aria-label="Filter by due date"
              className="input-field"
            >
              {DUE_DATE_FILTERS.map((opt) => (
                <option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Exact date filter + Active Filter Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="exact-date-filter"
                className="text-xs font-medium text-slate-500 dark:text-slate-400"
              >
                Specific due date:
              </label>
              <input
                id="exact-date-filter"
                type="date"
                value={!isPresetDate ? dueDate : ''}
                onChange={(e) => updateFilterParam('dueDate', e.target.value)}
                className="input-field !w-auto !py-1.5 text-xs"
              />
              {!isPresetDate && dueDate && (
                <button
                  type="button"
                  onClick={() => updateFilterParam('dueDate', '')}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Clear date
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        </section>

        {/* Task List Content */}
        {loading ? (
          <Loading message="Loading tasks..." />
        ) : error ? (
          <div className="card flex flex-col items-center justify-center p-10 text-center">
            <AlertCircle className="h-10 w-10 text-rose-500" />
            <h2 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
              Could not load tasks
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <button type="button" onClick={fetchTasks} className="btn-primary mt-4">
              Retry
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <div className="card flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <ClipboardList className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
              {hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              {hasActiveFilters
                ? 'Try adjusting your search or filter criteria to see more tasks.'
                : 'Stay organized by creating your first task with a priority, category, and due date.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters && (
                <button type="button" onClick={handleClearFilters} className="btn-secondary">
                  Clear Filters
                </button>
              )}
              <button type="button" onClick={handleOpenCreate} className="btn-primary">
                <Plus className="h-4 w-4" />
                <span>Create Task</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'
                  : 'space-y-3'
              }
            >
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  viewMode={viewMode}
                  onView={setViewingTask}
                  onEdit={handleOpenEdit}
                  onDelete={setDeleteTarget}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="card flex flex-col items-center justify-between gap-3 px-5 py-3.5 sm:flex-row">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Page <span className="font-semibold text-slate-900 dark:text-white">{pagination.page}</span> of{' '}
                  <span className="font-semibold text-slate-900 dark:text-white">{pagination.totalPages}</span>{' '}
                  ({pagination.total} total tasks)
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => updateFilterParam('page', String(page - 1))}
                    className="btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={!pagination.hasNextPage}
                    onClick={() => updateFilterParam('page', String(page + 1))}
                    className="btn-secondary !px-3 !py-1.5 text-xs"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modals */}
      <TaskForm
        isOpen={formOpen}
        initialTask={editingTask}
        submitting={submitting}
        onSubmit={handleSaveTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
      />

      <TaskDetailModal
        task={viewingTask}
        isOpen={Boolean(viewingTask)}
        onClose={() => setViewingTask(null)}
        onEdit={handleOpenEdit}
        onDelete={setDeleteTarget}
        onToggleComplete={handleToggleComplete}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title || 'this task'}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AppLayout>
  );
};

export default Tasks;
