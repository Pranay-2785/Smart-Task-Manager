import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ListTodo,
  Loader2,
  AlertCircle,
  Plus,
  ArrowRight,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import toast from 'react-hot-toast';
import AppLayout from '../components/AppLayout';
import StatCard from '../components/StatCard';
import Loading from '../components/Loading';
import TaskForm from '../components/TaskForm';
import TaskDetailModal from '../components/TaskDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import taskService from '../services/taskService';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../context/ThemeContext';
import { CHART_COLORS } from '../utils/constants';
import { formatDate, formatRelativeDue, isTaskOverdue } from '../utils/dateUtils';
import { getPriorityBadgeClasses, getStatusBadgeClasses } from '../utils/taskStyles';

const Dashboard = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [viewingTask, setViewingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      setError('');
      const data = await taskService.getStats();
      setStats(data.stats);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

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
      await fetchStats();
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
      await fetchStats();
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
      await fetchStats();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete task'));
    } finally {
      setDeleting(false);
    }
  };

  const firstName = user?.name?.split(' ')[0] || 'there';

  const statusChartData = (stats?.statusDistribution || []).filter((item) => item.count > 0);
  const priorityChartData = stats?.priorityDistribution || [];
  const categoryChartData = stats?.categoryDistribution || [];

  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#e2e8f0',
    borderRadius: '12px',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '13px',
  };

  return (
    <AppLayout
      title="Dashboard"
      subtitle={`Welcome back, ${firstName}. Here's your live task overview.`}
      onQuickAdd={handleOpenCreate}
    >
      {loading ? (
        <Loading message="Fetching live dashboard analytics..." />
      ) : error ? (
        <div className="card flex flex-col items-center justify-center p-10 text-center">
          <AlertCircle className="h-10 w-10 text-rose-500" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            Unable to load dashboard
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{error}</p>
          <button type="button" onClick={fetchStats} className="btn-primary mt-5">
            Try Again
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 5 Statistic Cards */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Tasks"
              value={stats.totalTasks}
              subtitle="All tasks in workspace"
              icon={ListTodo}
              color="indigo"
              onClick={() => navigate('/tasks')}
            />
            <StatCard
              title="Completed"
              value={stats.completedTasks}
              subtitle={`${stats.completionPercentage}% finished`}
              icon={CheckCircle2}
              color="emerald"
              onClick={() => navigate('/tasks?status=Completed')}
            />
            <StatCard
              title="Pending"
              value={stats.pendingTasks}
              subtitle="Waiting to start"
              icon={Clock}
              color="amber"
              onClick={() => navigate('/tasks?status=Pending')}
            />
            <StatCard
              title="In Progress"
              value={stats.inProgressTasks}
              subtitle="Currently active"
              icon={Loader2}
              color="blue"
              onClick={() => navigate('/tasks?status=In%20Progress')}
            />
            <StatCard
              title="Overdue"
              value={stats.overdueTasks}
              subtitle={stats.overdueTasks > 0 ? 'Needs attention' : 'All on track'}
              icon={AlertCircle}
              color="rose"
              onClick={() => navigate('/tasks?dueDate=overdue')}
            />
          </section>

          {/* Completion Progress Bar */}
          <section className="card p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Overall Task Completion
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {stats.completedTasks} of {stats.totalTasks} tasks completed
                  </p>
                </div>
              </div>
              <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {stats.completionPercentage}%
              </span>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>

            {stats.totalTasks === 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your workspace is empty. Create your first task to see live analytics.
                </p>
                <button type="button" onClick={handleOpenCreate} className="btn-primary !py-2">
                  <Plus className="h-4 w-4" />
                  <span>Add First Task</span>
                </button>
              </div>
            )}
          </section>

          {/* Charts Row */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Status Distribution Donut Chart */}
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Task Distribution by Status
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Breakdown across Pending, In Progress, and Completed
                  </p>
                </div>
              </div>

              {statusChartData.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center dark:border-slate-800">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    No task data yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Create tasks to visualize status distribution
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 sm:flex-row">
                  <div className="h-60 w-full sm:w-2/3">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={90}
                          paddingAngle={4}
                        >
                          {statusChartData.map((entry) => (
                            <Cell
                              key={entry.name}
                              fill={CHART_COLORS.status[entry.name] || '#64748b'}
                              stroke="none"
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex w-full flex-col gap-3 sm:w-1/3">
                    {(stats.statusDistribution || []).map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: CHART_COLORS.status[item.name] }}
                          />
                          <span className="text-slate-600 dark:text-slate-300">{item.name}</span>
                        </div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Priority Distribution Bar Chart */}
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                    Priority Distribution
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Number of tasks grouped by urgency level
                  </p>
                </div>
              </div>

              {stats.totalTasks === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center dark:border-slate-800">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    No priority data yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Assign priorities to tasks to see this breakdown
                  </p>
                </div>
              ) : (
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={priorityChartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={isDark ? '#1e293b' : '#e2e8f0'}
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                      />
                      <Tooltip contentStyle={tooltipStyle} cursor={{ fill: isDark ? '#1e293b' : '#f1f5f9' }} />
                      <Bar dataKey="count" name="Tasks" radius={[8, 8, 0, 0]} maxBarSize={56}>
                        {priorityChartData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_COLORS.priority[entry.name] || '#4f46e5'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>

          {/* Category Summary Pills */}
          {stats.totalTasks > 0 && (
            <section className="card p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                Tasks by Category
              </h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {categoryChartData.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => navigate(`/tasks?category=${encodeURIComponent(item.name)}`)}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-500/40"
                  >
                    <span className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
                      {item.name}
                    </span>
                    <span className="ml-2 text-sm font-bold text-slate-900 dark:text-white">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Overdue Alert Banner (only when overdue tasks exist) */}
          {stats.overdueList?.length > 0 && (
            <section className="card border-rose-200 bg-rose-50/60 p-5 dark:border-rose-500/30 dark:bg-rose-500/10">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-5 w-5" />
                  <h2 className="text-base font-semibold">
                    Overdue Tasks ({stats.overdueTasks})
                  </h2>
                </div>
                <Link
                  to="/tasks?dueDate=overdue"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline dark:text-rose-300"
                >
                  <span>View all overdue</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="space-y-2">
                {stats.overdueList.map((task) => (
                  <div
                    key={task._id}
                    onClick={() => setViewingTask(task)}
                    className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-3 shadow-sm transition-colors hover:bg-rose-50/60 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {task.title}
                      </p>
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {formatRelativeDue(task)} · Due {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${getPriorityBadgeClasses(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recent Tasks & Upcoming Deadlines */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Recent Tasks */}
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Recent Tasks
                </h2>
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  <span>View all</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.recentTasks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
                  <p className="text-sm text-slate-500 dark:text-slate-400">No recent tasks yet.</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {stats.recentTasks.map((task) => {
                    const overdue = isTaskOverdue(task);
                    return (
                      <div
                        key={task._id}
                        onClick={() => setViewingTask(task)}
                        className="flex cursor-pointer items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-90"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-sm font-medium text-slate-900 dark:text-white ${
                              task.status === 'Completed' ? 'line-through opacity-60' : ''
                            }`}
                          >
                            {task.title}
                          </p>
                          <p
                            className={`mt-0.5 text-xs ${
                              overdue
                                ? 'font-medium text-rose-600 dark:text-rose-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {task.category} · {formatDate(task.dueDate)}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                            task.status
                          )}`}
                        >
                          {task.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upcoming Deadlines */}
            <div className="card p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Upcoming Deadlines
                </h2>
                <Link
                  to="/tasks?dueDate=upcoming&sort=due_date"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                >
                  <span>View schedule</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.upcomingDeadlines.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-800">
                  <Calendar className="mx-auto h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    No upcoming deadlines. You&apos;re all caught up!
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {stats.upcomingDeadlines.map((task) => (
                    <div
                      key={task._id}
                      onClick={() => setViewingTask(task)}
                      className="flex cursor-pointer items-center justify-between gap-3 py-3 first:pt-0 last:pb-0 hover:opacity-90"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                          {task.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <Calendar className="h-3 w-3" />
                          <span>
                            {formatRelativeDue(task)} ({formatDate(task.dueDate)})
                          </span>
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClasses(
                          task.priority
                        )}`}
                      >
                        {task.priority}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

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

export default Dashboard;
