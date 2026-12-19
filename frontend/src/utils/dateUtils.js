const getUtcStartOfDay = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

export const isTaskOverdue = (task) => {
  if (!task || !task.dueDate || task.status === 'Completed') return false;
  return getUtcStartOfDay(task.dueDate) < getUtcStartOfDay();
};

export const isTaskDueToday = (task) => {
  if (!task || !task.dueDate || task.status === 'Completed') return false;
  return getUtcStartOfDay(task.dueDate) === getUtcStartOfDay();
};

export const formatDate = (dateInput) => {
  if (!dateInput) return 'No date';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return 'Invalid date';

  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

export const formatRelativeDue = (task) => {
  if (!task?.dueDate) return 'No due date';
  const diffDays = Math.round(
    (getUtcStartOfDay(task.dueDate) - getUtcStartOfDay()) / (1000 * 60 * 60 * 24)
  );

  if (task.status === 'Completed') return `Done · ${formatDate(task.dueDate)}`;
  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === -1) return 'Due yesterday';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 7) return `Due in ${diffDays} days`;
  return formatDate(task.dueDate);
};

export const toDateInputValue = (dateInput) => {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().split('T')[0];
};
