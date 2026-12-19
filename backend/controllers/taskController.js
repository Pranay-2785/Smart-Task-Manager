const mongoose = require('mongoose');
const Task = require('../models/Task');
const { PRIORITIES, STATUSES, CATEGORIES } = require('../models/Task');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getUtcDayBounds = (dateInput = new Date()) => {
  const d = new Date(dateInput);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const end = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1));
  return { start, end };
};

const ensureTaskOwnership = (task, userId) => {
  if (!task) {
    return { ok: false, status: 404, message: 'Task not found' };
  }
  if (task.user.toString() !== userId.toString()) {
    return {
      ok: false,
      status: 403,
      message: 'Forbidden: you do not have permission to access this task',
    };
  }
  return { ok: true };
};

// @desc    Get dashboard statistics for authenticated user
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user._id);
    const { start: startOfToday } = getUtcDayBounds();

    const [
      statusAgg,
      priorityAgg,
      categoryAgg,
      overdueTasks,
      recentTasks,
      upcomingDeadlines,
      overdueList,
    ] = await Promise.all([
      Task.aggregate([
        { $match: { user: userObjectId } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { user: userObjectId } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $match: { user: userObjectId } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Task.countDocuments({
        user: userObjectId,
        status: { $ne: 'Completed' },
        dueDate: { $lt: startOfToday },
      }),
      Task.find({ user: userObjectId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Task.find({
        user: userObjectId,
        status: { $ne: 'Completed' },
        dueDate: { $gte: startOfToday },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .lean(),
      Task.find({
        user: userObjectId,
        status: { $ne: 'Completed' },
        dueDate: { $lt: startOfToday },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .lean(),
    ]);

    const statusMap = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const item of statusAgg) {
      if (statusMap[item._id] !== undefined) statusMap[item._id] = item.count;
    }

    const priorityMap = Object.fromEntries(PRIORITIES.map((p) => [p, 0]));
    for (const item of priorityAgg) {
      if (priorityMap[item._id] !== undefined) priorityMap[item._id] = item.count;
    }

    const categoryMap = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    for (const item of categoryAgg) {
      if (categoryMap[item._id] !== undefined) categoryMap[item._id] = item.count;
    }

    const pendingTasks = statusMap['Pending'];
    const inProgressTasks = statusMap['In Progress'];
    const completedTasks = statusMap['Completed'];
    const totalTasks = pendingTasks + inProgressTasks + completedTasks;
    const completionPercentage =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
        overdueTasks,
        completionPercentage,
        statusDistribution: STATUSES.map((name) => ({
          name,
          count: statusMap[name],
        })),
        priorityDistribution: PRIORITIES.map((name) => ({
          name,
          count: priorityMap[name],
        })),
        categoryDistribution: CATEGORIES.map((name) => ({
          name,
          count: categoryMap[name],
        })),
        recentTasks,
        upcomingDeadlines,
        overdueList,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all tasks for authenticated user (with search, filters, sorting, pagination)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const {
      search,
      status,
      priority,
      category,
      dueDate,
      sort = 'newest',
      page = 1,
      limit = 12,
    } = req.query;

    const match = { user: new mongoose.Types.ObjectId(req.user._id) };

    if (search && search.trim()) {
      match.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }

    if (status) {
      match.status = status;
    }

    if (priority) {
      match.priority = priority;
    }

    if (category) {
      match.category = category;
    }

    if (dueDate) {
      const { start: todayStart, end: todayEnd } = getUtcDayBounds();

      if (dueDate === 'overdue') {
        match.dueDate = { $lt: todayStart };
        if (!status) {
          match.status = { $ne: 'Completed' };
        }
      } else if (dueDate === 'today') {
        match.dueDate = { $gte: todayStart, $lt: todayEnd };
      } else if (dueDate === 'upcoming') {
        match.dueDate = { $gte: todayStart };
        if (!status) {
          match.status = { $ne: 'Completed' };
        }
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
        const { start, end } = getUtcDayBounds(dueDate);
        if (!Number.isNaN(start.getTime())) {
          match.dueDate = { $gte: start, $lt: end };
        }
      }
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const isPrioritySort =
      sort === 'priority' || sort === 'priority_high' || sort === 'priority_low';

    let tasks;
    let total;

    if (isPrioritySort) {
      const direction = sort === 'priority_low' ? 1 : -1;
      const [result] = await Task.aggregate([
        { $match: match },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityRank: direction, dueDate: 1, createdAt: -1 } },
        {
          $facet: {
            items: [
              { $skip: skip },
              { $limit: limitNum },
              { $project: { priorityRank: 0 } },
            ],
            totalCount: [{ $count: 'count' }],
          },
        },
      ]);

      tasks = result?.items || [];
      total = result?.totalCount?.[0]?.count || 0;
    } else {
      let sortSpec = { createdAt: -1 };
      if (sort === 'oldest') sortSpec = { createdAt: 1 };
      if (sort === 'due_date') sortSpec = { dueDate: 1, createdAt: -1 };
      if (sort === 'due_date_desc') sortSpec = { dueDate: -1, createdAt: -1 };

      [tasks, total] = await Promise.all([
        Task.find(match).sort(sortSpec).skip(skip).limit(limitNum).lean(),
        Task.countDocuments(match),
      ]);
    }

    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    res.status(200).json({
      success: true,
      tasks,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    const check = ensureTaskOwnership(task, req.user._id);
    if (!check.ok) {
      return res.status(check.status).json({
        success: false,
        message: check.message,
      });
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, status, dueDate, category } = req.body;

    const task = await Task.create({
      title,
      description: description || '',
      priority: priority || 'Medium',
      status: status || 'Pending',
      dueDate: new Date(dueDate),
      category: category || 'Personal',
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    const check = ensureTaskOwnership(task, req.user._id);
    if (!check.ok) {
      return res.status(check.status).json({
        success: false,
        message: check.message,
      });
    }

    const allowedFields = ['title', 'description', 'priority', 'status', 'dueDate', 'category'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        task[field] = field === 'dueDate' ? new Date(req.body[field]) : req.body[field];
      }
    }

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update only a task's status
// @route   PATCH /api/tasks/:id/status
// @access  Private
const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    const check = ensureTaskOwnership(task, req.user._id);
    if (!check.ok) {
      return res.status(check.status).json({
        success: false,
        message: check.message,
      });
    }

    task.status = req.body.status;
    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: `Task marked as ${updatedTask.status}`,
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    const check = ensureTaskOwnership(task, req.user._id);
    if (!check.ok) {
      return res.status(check.status).json({
        success: false,
        message: check.message,
      });
    }

    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTaskStats,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
