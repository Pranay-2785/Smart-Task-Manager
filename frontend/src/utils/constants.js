export const PRIORITIES = ['Low', 'Medium', 'High'];
export const STATUSES = ['Pending', 'In Progress', 'Completed'];
export const CATEGORIES = ['Personal', 'Education', 'Work', 'Projects', 'Others'];

export const DUE_DATE_FILTERS = [
  { value: '', label: 'All Dates' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due Today' },
  { value: 'upcoming', label: 'Upcoming' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'priority_high', label: 'Priority: High to Low' },
  { value: 'priority_low', label: 'Priority: Low to High' },
  { value: 'due_date', label: 'Due Date: Soonest' },
  { value: 'due_date_desc', label: 'Due Date: Latest' },
];

export const CHART_COLORS = {
  status: {
    Completed: '#10b981',
    'In Progress': '#4f46e5',
    Pending: '#f59e0b',
  },
  priority: {
    High: '#ef4444',
    Medium: '#f59e0b',
    Low: '#10b981',
  },
};
